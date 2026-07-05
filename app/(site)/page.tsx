import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Countdown } from "@/components/countdown";
import { Card, CardContent } from "@/components/ui/card";

export default async function Home() {
  const supabase = await createClient();

  const { data: upcoming } = await supabase
    .from("tournaments")
    .select("*")
    .eq("status", "upcoming")
    .order("event_date", { ascending: true, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  const { data: lastCompleted } = await supabase
    .from("tournaments")
    .select("*")
    .eq("status", "completed")
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  let champion: { teamName: string; players: string[] } | null = null;
  if (lastCompleted) {
    const { data: finalMatch } = await supabase
      .from("matches")
      .select("*")
      .eq("tournament_id", lastCompleted.id)
      .eq("stage", "final")
      .not("winner_id", "is", null)
      .maybeSingle();

    if (finalMatch?.winner_id) {
      const { data: team } = await supabase
        .from("teams")
        .select("*")
        .eq("id", finalMatch.winner_id)
        .maybeSingle();

      if (team) {
        const { data: players } = await supabase
          .from("players")
          .select("*")
          .in(
            "id",
            [team.player1_id, team.player2_id].filter(
              (id): id is string => !!id
            )
          );
        champion = {
          teamName: team.name,
          players: players?.map((p) => p.name) ?? [],
        };
      }
    }
  }

  return (
    <div>
      <div className="relative overflow-hidden bg-secondary px-4 pt-11 pb-10">
        <div className="absolute -top-10 -right-10 h-[220px] w-[220px] rounded-full border-2 border-white/8" />
        <div className="mx-auto max-w-5xl">
          <div className="mb-2.5 text-xs font-bold tracking-[2px] text-secondary-foreground/70">
            {upcoming
              ? `${upcoming.name.toUpperCase()} · ${upcoming.year}`
              : "KOMMANDE TURNERING"}
          </div>
          <h1 className="max-w-[560px] text-[38px] leading-[1.05] font-extrabold tracking-[-0.5px] text-secondary-foreground">
            Borden är dukade. Turneringsdagen närmar sig.
          </h1>
          {upcoming ? (
            upcoming.event_date && <Countdown target={upcoming.event_date} />
          ) : (
            <p className="mt-4 text-secondary-foreground/70">
              Ingen kommande turnering inplanerad ännu — kika in igen snart.
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-8 pb-16">
        {champion && (
          <Card className="mb-5">
            <CardContent className="flex items-center gap-[18px]">
              <div className="flex h-[78px] w-[78px] flex-none items-center justify-center rounded-full border-[3px] border-primary bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_6px,var(--background)_6px,var(--background)_12px)] text-center font-mono text-[8px] font-semibold text-muted-foreground">
                LAG
                <br />
                FOTO
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold tracking-[1.5px] text-muted-foreground">
                  REGERANDE MÄSTARE — {lastCompleted?.year}
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold text-foreground">
                  {champion.teamName}
                </p>
                {champion.players.length > 0 && (
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    {champion.players.join(" & ")}
                  </p>
                )}
              </div>
              <Link
                href="/tournament"
                className="flex-none rounded-md bg-primary px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-primary-foreground"
              >
                FÖRSVARA ▸
              </Link>
            </CardContent>
          </Card>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <NavCard
            href="/rules"
            title="Regler"
            description="Armbågsregeln, svarsrätt, ö-regeln och mer."
          />
          <NavCard
            href="/tournament"
            title="Live-turnering"
            description="Gruppställning och slutspelet live."
          />
          <NavCard
            href="/history"
            title="Bildarkiv"
            description="Slutspel och bildgallerier från tidigare år."
          />
        </section>
      </div>
    </div>
  );
}

function NavCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full transition-colors hover:bg-accent">
        <CardContent className="flex flex-col gap-1">
          <p className="text-sm font-extrabold text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
