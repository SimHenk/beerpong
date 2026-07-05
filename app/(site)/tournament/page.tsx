import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TournamentLive } from "@/components/tournament-live";

export default async function TournamentPage() {
  const supabase = await createClient();

  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .in("status", ["group_stage", "knockout"])
    .order("event_date", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  if (!tournament) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Ingen live-turnering just nu</h1>
        <p className="mt-2 text-muted-foreground">
          Kika in igen på tävlingsdagen, eller bläddra i{" "}
          <Link href="/history" className="underline">
            arkivet
          </Link>
          .
        </p>
      </div>
    );
  }

  const [{ data: teams }, { data: groups }, { data: matches }] = await Promise.all([
    supabase.from("teams").select("*").eq("tournament_id", tournament.id),
    supabase.from("groups").select("*").eq("tournament_id", tournament.id).order("name"),
    supabase.from("matches").select("*").eq("tournament_id", tournament.id),
  ]);

  const { data: groupMembers } = await supabase
    .from("group_members")
    .select("*")
    .in("group_id", (groups ?? []).map((g) => g.id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="mb-1 text-3xl font-bold tracking-tight">
        {tournament.name}
      </h1>
      <p className="mb-8 text-muted-foreground">{tournament.year} — Live</p>
      <TournamentLive
        tournamentId={tournament.id}
        teams={teams ?? []}
        groups={groups ?? []}
        initialGroupMembers={groupMembers ?? []}
        initialMatches={matches ?? []}
      />
    </div>
  );
}
