"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/types";
import { GroupStandings } from "@/components/group-standings";
import { BracketView } from "@/components/bracket-view";

type Team = Database["public"]["Tables"]["teams"]["Row"];
type Group = Database["public"]["Tables"]["groups"]["Row"];
type GroupMember = Database["public"]["Tables"]["group_members"]["Row"];
type Match = Database["public"]["Tables"]["matches"]["Row"];

function upsertById<T extends { id: string }>(
  prev: T[],
  eventType: "INSERT" | "UPDATE" | "DELETE",
  newRow: T | null,
  oldRow: T | null
): T[] {
  if (eventType === "DELETE") {
    return prev.filter((row) => row.id !== oldRow?.id);
  }
  if (!newRow) return prev;
  const exists = prev.some((row) => row.id === newRow.id);
  return exists
    ? prev.map((row) => (row.id === newRow.id ? newRow : row))
    : [...prev, newRow];
}

export function TournamentLive({
  tournamentId,
  teams,
  groups,
  initialGroupMembers,
  initialMatches,
}: {
  tournamentId: string;
  teams: Team[];
  groups: Group[];
  initialGroupMembers: GroupMember[];
  initialMatches: Match[];
}) {
  const [groupMembers, setGroupMembers] = useState(initialGroupMembers);
  const [matches, setMatches] = useState(initialMatches);

  const groupIds = useMemo(() => new Set(groups.map((g) => g.id)), [groups]);
  const teamName = useMemo(() => {
    const map = new Map(teams.map((t) => [t.id, t.name]));
    return (id: string | null) => (id ? map.get(id) ?? "Ej klart" : "Ej klart");
  }, [teams]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`tournament-${tournamentId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "matches",
          filter: `tournament_id=eq.${tournamentId}`,
        },
        (payload) => {
          setMatches((prev) =>
            upsertById(
              prev,
              payload.eventType,
              payload.new as Match | null,
              payload.old as Match | null
            )
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "group_members" },
        (payload) => {
          const row = (payload.new ?? payload.old) as GroupMember;
          if (!groupIds.has(row.group_id)) return;
          setGroupMembers((prev) =>
            upsertById(
              prev,
              payload.eventType,
              payload.new as GroupMember | null,
              payload.old as GroupMember | null
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tournamentId, groupIds]);

  return (
    <div className="space-y-12">
      <section>
        <h2 className="mb-4 text-xl font-semibold">Gruppspel</h2>
        <GroupStandings
          groups={groups}
          groupMembers={groupMembers}
          teamName={teamName}
        />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Slutspel</h2>
        <BracketView matches={matches} teamName={teamName} />
      </section>
    </div>
  );
}
