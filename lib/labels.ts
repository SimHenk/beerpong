import type { MatchStage, TournamentStatus } from "@/lib/supabase/types";

export const STATUS_LABEL: Record<TournamentStatus, string> = {
  upcoming: "Kommande",
  group_stage: "Gruppspel",
  knockout: "Slutspel",
  completed: "Avslutad",
};

export const STAGE_LABEL: Record<MatchStage, string> = {
  group: "Grupp",
  quarterfinal: "Kvartsfinal",
  semifinal: "Semifinal",
  final: "Final",
};
