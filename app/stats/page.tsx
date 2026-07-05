import { createClient } from "@/lib/supabase/server";
import { computeHallOfFame } from "@/lib/stats";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function StatsPage() {
  const supabase = await createClient();

  const [{ data: tournaments }, { data: teams }, { data: matches }, { data: players }] =
    await Promise.all([
      supabase.from("tournaments").select("*"),
      supabase.from("teams").select("*"),
      supabase.from("matches").select("*"),
      supabase.from("players").select("*"),
    ]);

  const { mostWins, winPct, cupDiff, backToBack } = computeHallOfFame({
    tournaments: tournaments ?? [],
    teams: teams ?? [],
    matches: matches ?? [],
    players: players ?? [],
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Topplistan</h1>
      <p className="mb-8 text-muted-foreground">
        Statistik genom tidernas, från alla turneringar som spelats.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <LeaderboardCard title="Flest turneringsvinster">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Spelare</TableHead>
                <TableHead className="text-right">Titlar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mostWins.slice(0, 10).map((r) => (
                <TableRow key={r.playerId}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="text-right">{r.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <EmptyState show={mostWins.length === 0} />
        </LeaderboardCard>

        <LeaderboardCard title="Högst vinstprocent genom tidernas">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Spelare</TableHead>
                <TableHead className="text-right">V-F</TableHead>
                <TableHead className="text-right">Vinst%</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {winPct.slice(0, 10).map((r) => (
                <TableRow key={r.playerId}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="text-right">
                    {r.wins}-{r.losses}
                  </TableCell>
                  <TableCell className="text-right">
                    {(r.pct * 100).toFixed(0)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <EmptyState show={winPct.length === 0} />
        </LeaderboardCard>

        <LeaderboardCard title="Flest sänkta koppar (+/- genom tidernas)">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Spelare</TableHead>
                <TableHead className="text-right">+/-</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cupDiff.slice(0, 10).map((r) => (
                <TableRow key={r.playerId}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="text-right">
                    {r.value > 0 ? "+" : ""}
                    {r.value}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <EmptyState show={cupDiff.length === 0} />
        </LeaderboardCard>

        <LeaderboardCard title="Mästare två år i rad">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Spelare</TableHead>
                <TableHead className="text-right">Svit</TableHead>
                <TableHead className="text-right">År</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {backToBack.slice(0, 10).map((r) => (
                <TableRow key={r.playerId}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="text-right">{r.streak}</TableCell>
                  <TableCell className="text-right">
                    {r.fromYear}–{r.toYear}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <EmptyState show={backToBack.length === 0} />
        </LeaderboardCard>
      </div>
    </div>
  );
}

function LeaderboardCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function EmptyState({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="py-4 text-sm text-muted-foreground">
      Inga avslutade turneringar än.
    </p>
  );
}
