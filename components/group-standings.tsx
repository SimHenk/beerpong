import type { Database } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Group = Database["public"]["Tables"]["groups"]["Row"];
type GroupMember = Database["public"]["Tables"]["group_members"]["Row"];

export function GroupStandings({
  groups,
  groupMembers,
  teamName,
}: {
  groups: Group[];
  groupMembers: GroupMember[];
  teamName: (id: string | null) => string;
}) {
  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Grupperna är inte skapade ännu.
      </p>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {groups.map((g) => {
        const rows = groupMembers
          .filter((gm) => gm.group_id === g.id)
          .sort(
            (a, b) =>
              b.wins - a.wins ||
              b.cup_differential - a.cup_differential ||
              a.losses - b.losses
          );
        return (
          <Card key={g.id}>
            <CardHeader>
              <CardTitle>{g.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary hover:bg-secondary">
                    <TableHead className="text-secondary-foreground/80">
                      Lag
                    </TableHead>
                    <TableHead className="text-right text-secondary-foreground/80">
                      S
                    </TableHead>
                    <TableHead className="text-right text-secondary-foreground/80">
                      V
                    </TableHead>
                    <TableHead className="text-right text-secondary-foreground/80">
                      F
                    </TableHead>
                    <TableHead className="text-right text-secondary-foreground/80">
                      +/-
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((gm) => (
                    <TableRow key={gm.id}>
                      <TableCell className="font-medium">
                        {teamName(gm.team_id)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {gm.wins + gm.losses}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {gm.wins}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {gm.losses}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right tabular-nums font-medium",
                          gm.cup_differential > 0
                            ? "text-positive"
                            : gm.cup_differential < 0
                              ? "text-destructive"
                              : ""
                        )}
                      >
                        {gm.cup_differential > 0 ? "+" : ""}
                        {gm.cup_differential}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
