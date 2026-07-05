"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { MatchStage } from "@/lib/supabase/types";

export async function createPlayer(formData: FormData) {
  const tournamentId = String(formData.get("tournament_id"));
  const name = String(formData.get("name") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("players").insert({ name });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}

export async function createTeam(formData: FormData) {
  const tournamentId = String(formData.get("tournament_id"));
  const name = String(formData.get("name") ?? "");
  const player1Id = formData.get("player1_id");
  const player2Id = formData.get("player2_id");

  const supabase = await createClient();
  const { error } = await supabase.from("teams").insert({
    tournament_id: tournamentId,
    name,
    player1_id: player1Id ? String(player1Id) : null,
    player2_id: player2Id ? String(player2Id) : null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}

export async function createGroup(formData: FormData) {
  const tournamentId = String(formData.get("tournament_id"));
  const name = String(formData.get("name") ?? "");

  const supabase = await createClient();
  const { error } = await supabase
    .from("groups")
    .insert({ tournament_id: tournamentId, name });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}

export async function addTeamToGroup(formData: FormData) {
  const tournamentId = String(formData.get("tournament_id"));
  const groupId = String(formData.get("group_id"));
  const teamId = String(formData.get("team_id"));

  const supabase = await createClient();
  const { error } = await supabase
    .from("group_members")
    .insert({ group_id: groupId, team_id: teamId });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}

export async function createMatch(formData: FormData) {
  const tournamentId = String(formData.get("tournament_id"));
  const stage = String(formData.get("stage")) as MatchStage;
  const team1Id = formData.get("team1_id");
  const team2Id = formData.get("team2_id");
  const nextMatchId = formData.get("next_match_id");
  const sortOrderRaw = formData.get("sort_order");

  const supabase = await createClient();
  const { error } = await supabase.from("matches").insert({
    tournament_id: tournamentId,
    stage,
    team1_id: team1Id ? String(team1Id) : null,
    team2_id: team2Id ? String(team2Id) : null,
    next_match_id: nextMatchId ? String(nextMatchId) : null,
    sort_order: sortOrderRaw ? Number(sortOrderRaw) : null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}

/**
 * Records/corrects a match score. Group-stage standings and knockout
 * bracket progression are derived here rather than edited by hand, so a
 * corrected score re-derives deltas from the match's *previous* state
 * instead of blindly incrementing (safe to resubmit after a mistake).
 */
export async function submitMatchScore(formData: FormData) {
  const matchId = String(formData.get("match_id"));
  const tournamentId = String(formData.get("tournament_id"));
  const team1Score = Number(formData.get("team1_score"));
  const team2Score = Number(formData.get("team2_score"));

  const supabase = await createClient();

  const { data: match, error: matchError } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .single();
  if (matchError || !match) throw new Error(matchError?.message ?? "Match not found");

  const oldTeam1Score = match.team1_score;
  const oldTeam2Score = match.team2_score;
  const oldWinnerId = match.winner_id;

  const newWinnerId =
    team1Score === team2Score
      ? null
      : team1Score > team2Score
        ? match.team1_id
        : match.team2_id;

  const { error: updateError } = await supabase
    .from("matches")
    .update({
      team1_score: team1Score,
      team2_score: team2Score,
      winner_id: newWinnerId,
    })
    .eq("id", matchId);
  if (updateError) throw new Error(updateError.message);

  // --- Group-stage standings ---
  if (match.stage === "group" && match.team1_id && match.team2_id) {
    const { data: members } = await supabase
      .from("group_members")
      .select("*")
      .in("team_id", [match.team1_id, match.team2_id]);

    const oldHasScore = oldTeam1Score !== null && oldTeam2Score !== null;
    const contribution = (
      myOld: number | null,
      oppOld: number | null,
      myNew: number,
      oppNew: number
    ) => {
      const oldWin = oldHasScore && myOld! > oppOld! ? 1 : 0;
      const oldLoss = oldHasScore && myOld! < oppOld! ? 1 : 0;
      const oldCup = oldHasScore ? myOld! - oppOld! : 0;
      const newWin = myNew > oppNew ? 1 : 0;
      const newLoss = myNew < oppNew ? 1 : 0;
      const newCup = myNew - oppNew;
      return {
        winDelta: newWin - oldWin,
        lossDelta: newLoss - oldLoss,
        cupDelta: newCup - oldCup,
      };
    };

    const team1Member = members?.find((m) => m.team_id === match.team1_id);
    const team2Member = members?.find((m) => m.team_id === match.team2_id);

    if (team1Member) {
      const d = contribution(oldTeam1Score, oldTeam2Score, team1Score, team2Score);
      await supabase
        .from("group_members")
        .update({
          wins: team1Member.wins + d.winDelta,
          losses: team1Member.losses + d.lossDelta,
          cup_differential: team1Member.cup_differential + d.cupDelta,
        })
        .eq("id", team1Member.id);
    }
    if (team2Member) {
      const d = contribution(oldTeam2Score, oldTeam1Score, team2Score, team1Score);
      await supabase
        .from("group_members")
        .update({
          wins: team2Member.wins + d.winDelta,
          losses: team2Member.losses + d.lossDelta,
          cup_differential: team2Member.cup_differential + d.cupDelta,
        })
        .eq("id", team2Member.id);
    }
  }

  // --- Knockout bracket progression ---
  if (match.next_match_id) {
    const { data: nextMatch } = await supabase
      .from("matches")
      .select("*")
      .eq("id", match.next_match_id)
      .single();

    if (nextMatch) {
      let team1_id = nextMatch.team1_id;
      let team2_id = nextMatch.team2_id;

      if (oldWinnerId && team1_id === oldWinnerId) {
        team1_id = newWinnerId;
      } else if (oldWinnerId && team2_id === oldWinnerId) {
        team2_id = newWinnerId;
      } else if (newWinnerId && team1_id === null) {
        team1_id = newWinnerId;
      } else if (newWinnerId && team2_id === null) {
        team2_id = newWinnerId;
      }

      await supabase
        .from("matches")
        .update({ team1_id, team2_id })
        .eq("id", nextMatch.id);
    }
  }

  revalidatePath(`/admin/tournaments/${tournamentId}`);
  revalidatePath("/tournament");
}
