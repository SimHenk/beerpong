import type { Database } from "@/lib/supabase/types";

type Tournament = Database["public"]["Tables"]["tournaments"]["Row"];
type Team = Database["public"]["Tables"]["teams"]["Row"];
type Match = Database["public"]["Tables"]["matches"]["Row"];
type Player = Database["public"]["Tables"]["players"]["Row"];

export type LeaderboardRow = { playerId: string; name: string; value: number };
export type WinPctRow = {
  playerId: string;
  name: string;
  wins: number;
  losses: number;
  pct: number;
};
export type StreakRow = {
  playerId: string;
  name: string;
  streak: number;
  fromYear: number;
  toYear: number;
};

export function computeHallOfFame({
  tournaments,
  teams,
  matches,
  players,
}: {
  tournaments: Tournament[];
  teams: Team[];
  matches: Match[];
  players: Player[];
}) {
  const playerName = new Map(players.map((p) => [p.id, p.name]));
  const teamById = new Map(teams.map((t) => [t.id, t]));
  const teamPlayers = (teamId: string | null): string[] => {
    if (!teamId) return [];
    const team = teamById.get(teamId);
    if (!team) return [];
    return [team.player1_id, team.player2_id].filter(
      (id): id is string => !!id
    );
  };

  // --- Most tournament wins + back-to-back streaks ---
  const winsByPlayer = new Map<string, number>();
  const championYearsByPlayer = new Map<string, number[]>();

  for (const t of tournaments) {
    if (t.status !== "completed") continue;
    const final = matches.find(
      (m) => m.tournament_id === t.id && m.stage === "final" && m.winner_id
    );
    if (!final?.winner_id) continue;
    for (const playerId of teamPlayers(final.winner_id)) {
      winsByPlayer.set(playerId, (winsByPlayer.get(playerId) ?? 0) + 1);
      const years = championYearsByPlayer.get(playerId) ?? [];
      years.push(t.year);
      championYearsByPlayer.set(playerId, years);
    }
  }

  const mostWins: LeaderboardRow[] = [...winsByPlayer.entries()]
    .map(([playerId, value]) => ({
      playerId,
      name: playerName.get(playerId) ?? "Okänd",
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const backToBack: StreakRow[] = [];
  for (const [playerId, years] of championYearsByPlayer.entries()) {
    const sorted = [...new Set(years)].sort((a, b) => a - b);
    let streak = 1;
    let bestStreak = 1;
    let bestFrom = sorted[0];
    let bestTo = sorted[0];
    let from = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === sorted[i - 1] + 1) {
        streak++;
      } else {
        streak = 1;
        from = sorted[i];
      }
      if (streak > bestStreak) {
        bestStreak = streak;
        bestFrom = from;
        bestTo = sorted[i];
      }
    }
    if (bestStreak >= 2) {
      backToBack.push({
        playerId,
        name: playerName.get(playerId) ?? "Okänd",
        streak: bestStreak,
        fromYear: bestFrom,
        toYear: bestTo,
      });
    }
  }
  backToBack.sort((a, b) => b.streak - a.streak);

  // --- Win percentage + cup differential, across every played match ---
  const record = new Map<
    string,
    { wins: number; losses: number; cupDiff: number }
  >();
  const bump = (
    playerId: string,
    delta: { wins?: number; losses?: number; cupDiff?: number }
  ) => {
    const r = record.get(playerId) ?? { wins: 0, losses: 0, cupDiff: 0 };
    r.wins += delta.wins ?? 0;
    r.losses += delta.losses ?? 0;
    r.cupDiff += delta.cupDiff ?? 0;
    record.set(playerId, r);
  };

  for (const m of matches) {
    if (m.team1_score === null || m.team2_score === null) continue;
    const diff1 = m.team1_score - m.team2_score;
    for (const playerId of teamPlayers(m.team1_id)) {
      bump(playerId, {
        wins: m.winner_id === m.team1_id ? 1 : 0,
        losses: m.winner_id === m.team2_id ? 1 : 0,
        cupDiff: diff1,
      });
    }
    for (const playerId of teamPlayers(m.team2_id)) {
      bump(playerId, {
        wins: m.winner_id === m.team2_id ? 1 : 0,
        losses: m.winner_id === m.team1_id ? 1 : 0,
        cupDiff: -diff1,
      });
    }
  }

  const winPct: WinPctRow[] = [...record.entries()]
    .filter(([, r]) => r.wins + r.losses > 0)
    .map(([playerId, r]) => ({
      playerId,
      name: playerName.get(playerId) ?? "Okänd",
      wins: r.wins,
      losses: r.losses,
      pct: r.wins / (r.wins + r.losses),
    }))
    .sort((a, b) => b.pct - a.pct || b.wins - a.wins);

  const cupDiff: LeaderboardRow[] = [...record.entries()]
    .map(([playerId, r]) => ({
      playerId,
      name: playerName.get(playerId) ?? "Okänd",
      value: r.cupDiff,
    }))
    .sort((a, b) => b.value - a.value);

  return { mostWins, winPct, cupDiff, backToBack };
}
