import Link from "next/link";
import { Trophy, BookOpen, Radio, Images } from "lucide-react";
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
    <div className="mx-auto max-w-5xl px-4 py-16">
      <section className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Den årliga Beer Pong-turneringen
        </h1>
        {upcoming ? (
          <>
            <p className="text-lg text-muted-foreground">
              {upcoming.name} — {upcoming.year}
            </p>
            {upcoming.event_date && <Countdown target={upcoming.event_date} />}
          </>
        ) : (
          <p className="text-lg text-muted-foreground">
            Ingen kommande turnering inplanerad ännu — kika in igen snart.
          </p>
        )}
      </section>

      {champion && (
        <section className="mt-16">
          <Card className="border-amber-500/40 bg-amber-500/5">
            <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
              <Trophy className="size-8 text-amber-500" />
              <p className="text-sm uppercase tracking-wide text-muted-foreground">
                Regerande mästare — {lastCompleted?.year}
              </p>
              <p className="text-2xl font-bold">{champion.teamName}</p>
              {champion.players.length > 0 && (
                <p className="text-muted-foreground">
                  {champion.players.join(" & ")}
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        <NavCard
          href="/rules"
          icon={<BookOpen className="size-6" />}
          title="Husregler"
          description="Armbågsregeln, svarsrätt, ö-regeln och mer."
        />
        <NavCard
          href="/tournament"
          icon={<Radio className="size-6" />}
          title="Live-turnering"
          description="Gruppställning och slutspelet live."
        />
        <NavCard
          href="/history"
          icon={<Images className="size-6" />}
          title="Bildarkiv"
          description="Slutspel och bildgallerier från tidigare år."
        />
      </section>
    </div>
  );
}

function NavCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full transition-colors hover:bg-muted/50">
        <CardContent className="flex flex-col gap-2 pt-6">
          {icon}
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
