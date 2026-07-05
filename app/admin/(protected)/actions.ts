"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { TournamentStatus } from "@/lib/supabase/types";

export async function createTournament(formData: FormData) {
  const year = Number(formData.get("year"));
  const name = String(formData.get("name") ?? "");
  const event_pin = String(formData.get("event_pin") ?? "");
  const eventDateRaw = String(formData.get("event_date") ?? "");
  const event_date = eventDateRaw
    ? new Date(eventDateRaw).toISOString()
    : null;

  const supabase = await createClient();
  const { error } = await supabase
    .from("tournaments")
    .insert({ year, name, event_pin, event_date });

  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

export async function updateTournamentStatus(
  tournamentId: string,
  status: TournamentStatus
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("tournaments")
    .update({ status })
    .eq("id", tournamentId);

  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath(`/admin/tournaments/${tournamentId}`);
}
