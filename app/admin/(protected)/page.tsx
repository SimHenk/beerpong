import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createTournament } from "./actions";
import { STATUS_LABEL } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminHomePage() {
  const supabase = await createClient();
  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("*")
    .order("year", { ascending: false });

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Ny turnering</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createTournament} className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="year">År</Label>
              <Input id="year" name="year" type="number" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Namn</Label>
              <Input id="name" name="name" required placeholder="Sommarens Beer Pong-mästerskap" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event_pin">PIN-kod</Label>
              <Input
                id="event_pin"
                name="event_pin"
                required
                maxLength={4}
                pattern="\d{4}"
                placeholder="2026"
              />
            </div>
            <div className="space-y-2 sm:col-span-4">
              <Label htmlFor="event_date">Datum & tid</Label>
              <Input id="event_date" name="event_date" type="datetime-local" />
            </div>
            <Button type="submit" className="sm:col-span-4">
              Skapa turnering
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Turneringar</h2>
        {tournaments?.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {tournaments.map((t) => (
              <Link key={t.id} href={`/admin/tournaments/${t.id}`}>
                <Card className="transition-colors hover:bg-muted/50">
                  <CardContent className="flex items-center justify-between pt-6">
                    <div>
                      <p className="font-medium">
                        {t.name} ({t.year})
                      </p>
                      <p className="text-sm text-muted-foreground">
                        PIN: {t.event_pin}
                      </p>
                    </div>
                    <Badge variant="secondary">{STATUS_LABEL[t.status]}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Inga turneringar än — skapa en ovan.
          </p>
        )}
      </div>
    </div>
  );
}
