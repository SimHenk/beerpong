import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateTournamentStatus } from "../../actions";
import {
  createPlayer,
  createTeam,
  createGroup,
  addTeamToGroup,
  createMatch,
  submitMatchScore,
} from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import type { TournamentStatus } from "@/lib/supabase/types";
import { STATUS_LABEL, STAGE_LABEL } from "@/lib/labels";

const STATUSES: TournamentStatus[] = [
  "upcoming",
  "group_stage",
  "knockout",
  "completed",
];
const STAGES = ["group", "quarterfinal", "semifinal", "final"] as const;

export default async function TournamentAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: tournament }, { data: players }, { data: teams }, { data: groups }, { data: matches }] =
    await Promise.all([
      supabase.from("tournaments").select("*").eq("id", id).single(),
      supabase.from("players").select("*").order("name"),
      supabase.from("teams").select("*").eq("tournament_id", id).order("name"),
      supabase.from("groups").select("*").eq("tournament_id", id).order("name"),
      supabase
        .from("matches")
        .select("*")
        .eq("tournament_id", id)
        .order("stage")
        .order("sort_order"),
    ]);

  if (!tournament) notFound();

  const teamName = (teamId: string | null) =>
    teamId ? teams?.find((t) => t.id === teamId)?.name ?? "Ej klart" : "Ej klart";

  const { data: groupMembers } = await supabase
    .from("group_members")
    .select("*")
    .in("group_id", (groups ?? []).map((g) => g.id));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {tournament.name} ({tournament.year})
          </h1>
          <p className="text-sm text-muted-foreground">
            PIN-kod: {tournament.event_pin}
          </p>
        </div>
        <form
          action={async (formData: FormData) => {
            "use server";
            await updateTournamentStatus(
              id,
              formData.get("status") as TournamentStatus
            );
          }}
          className="flex items-center gap-2"
        >
          <select
            name="status"
            defaultValue={tournament.status}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          <Button type="submit" size="sm">
            Uppdatera status
          </Button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spelare</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={createPlayer} className="flex gap-2">
              <input type="hidden" name="tournament_id" value={id} />
              <Input name="name" placeholder="Spelarnamn" required />
              <Button type="submit">Lägg till</Button>
            </form>
            <ul className="space-y-1 text-sm">
              {players?.map((p) => <li key={p.id}>{p.name}</li>)}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lag</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={createTeam} className="grid grid-cols-2 gap-2">
              <input type="hidden" name="tournament_id" value={id} />
              <Input
                name="name"
                placeholder="Lagnamn"
                required
                className="col-span-2"
              />
              <select
                name="player1_id"
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value="">Spelare 1</option>
                {players?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                name="player2_id"
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value="">Spelare 2</option>
                {players?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <Button type="submit" className="col-span-2">
                Lägg till lag
              </Button>
            </form>
            <ul className="space-y-1 text-sm">
              {teams?.map((t) => <li key={t.id}>{t.name}</li>)}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grupper & ställning</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-4">
            <form action={createGroup} className="flex gap-2">
              <input type="hidden" name="tournament_id" value={id} />
              <Input name="name" placeholder="Grupp A" required />
              <Button type="submit">Lägg till grupp</Button>
            </form>
            <form action={addTeamToGroup} className="flex gap-2">
              <input type="hidden" name="tournament_id" value={id} />
              <select
                name="group_id"
                required
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value="">Grupp</option>
                {groups?.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <select
                name="team_id"
                required
                className="h-9 rounded-md border bg-background px-2 text-sm"
              >
                <option value="">Lag</option>
                {teams?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <Button type="submit">Tilldela grupp</Button>
            </form>
          </div>

          {groups?.map((g) => (
            <div key={g.id}>
              <h3 className="mb-2 font-medium">{g.name}</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lag</TableHead>
                    <TableHead>V</TableHead>
                    <TableHead>F</TableHead>
                    <TableHead>+/-</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groupMembers
                    ?.filter((gm) => gm.group_id === g.id)
                    .map((gm) => (
                      <TableRow key={gm.id}>
                        <TableCell>{teamName(gm.team_id)}</TableCell>
                        <TableCell>{gm.wins}</TableCell>
                        <TableCell>{gm.losses}</TableCell>
                        <TableCell>{gm.cup_differential}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Matcher</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form action={createMatch} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <input type="hidden" name="tournament_id" value={id} />
            <select
              name="stage"
              required
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
            <select
              name="team1_id"
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              <option value="">Lag 1</option>
              {teams?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              name="team2_id"
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              <option value="">Lag 2</option>
              {teams?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <select
              name="next_match_id"
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              <option value="">Går vidare till (valfritt)</option>
              {matches?.map((m) => (
                <option key={m.id} value={m.id}>
                  {STAGE_LABEL[m.stage]} — {teamName(m.team1_id)} vs {teamName(m.team2_id)}
                </option>
              ))}
            </select>
            <Input name="sort_order" type="number" placeholder="Ordning" />
            <Button type="submit">Lägg till match</Button>
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Omgång</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Resultat</TableHead>
                <TableHead>Vinnare</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches?.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>{STAGE_LABEL[m.stage]}</TableCell>
                  <TableCell>
                    {teamName(m.team1_id)} vs {teamName(m.team2_id)}
                  </TableCell>
                  <TableCell>
                    <form
                      action={submitMatchScore}
                      className="flex items-center gap-1"
                    >
                      <input type="hidden" name="match_id" value={m.id} />
                      <input type="hidden" name="tournament_id" value={id} />
                      <Input
                        name="team1_score"
                        type="number"
                        defaultValue={m.team1_score ?? ""}
                        className="w-16"
                      />
                      <span>-</span>
                      <Input
                        name="team2_score"
                        type="number"
                        defaultValue={m.team2_score ?? ""}
                        className="w-16"
                      />
                      <Button type="submit" size="sm">
                        Spara
                      </Button>
                    </form>
                  </TableCell>
                  <TableCell>{teamName(m.winner_id)}</TableCell>
                  <TableCell />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
