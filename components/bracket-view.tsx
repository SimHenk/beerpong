import type { Database, MatchStage } from "@/lib/supabase/types";
import { STAGE_LABEL } from "@/lib/labels";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Match = Database["public"]["Tables"]["matches"]["Row"];

const STAGE_ORDER: MatchStage[] = ["quarterfinal", "semifinal", "final"];

export function BracketView({
  matches,
  teamName,
}: {
  matches: Match[];
  teamName: (id: string | null) => string;
}) {
  const knockoutMatches = matches.filter((m) => m.stage !== "group");

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {STAGE_ORDER.map((stage) => (
        <div key={stage} className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            {STAGE_LABEL[stage]}
          </h3>
          <div className="space-y-3">
            {knockoutMatches
              .filter((m) => m.stage === stage)
              .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
              .map((m) => (
                <Card key={m.id}>
                  <CardContent className="space-y-2 py-4">
                    <MatchRow
                      name={teamName(m.team1_id)}
                      score={m.team1_score}
                      isWinner={!!m.winner_id && m.winner_id === m.team1_id}
                    />
                    <MatchRow
                      name={teamName(m.team2_id)}
                      score={m.team2_score}
                      isWinner={!!m.winner_id && m.winner_id === m.team2_id}
                    />
                  </CardContent>
                </Card>
              ))}
            {knockoutMatches.filter((m) => m.stage === stage).length ===
              0 && (
              <p className="text-sm text-muted-foreground">Ej klart än.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function MatchRow({
  name,
  score,
  isWinner,
}: {
  name: string;
  score: number | null;
  isWinner: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={isWinner ? "font-semibold" : ""}>{name}</span>
      <div className="flex items-center gap-2">
        <span className="tabular-nums">{score ?? "-"}</span>
        {isWinner && <Badge variant="secondary">V</Badge>}
      </div>
    </div>
  );
}
