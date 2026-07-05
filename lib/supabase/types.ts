// Hand-written to match supabase/migrations/20260705000000_init_schema.sql.
// Once the project is linked, regenerate with:
//   npx supabase gen types typescript --project-id <ref> > lib/supabase/types.ts

export type TournamentStatus =
  | "upcoming"
  | "group_stage"
  | "knockout"
  | "completed";

export type MatchStage = "group" | "quarterfinal" | "semifinal" | "final";

export type MediaType = "image" | "video";

export interface Database {
  public: {
    Tables: {
      tournaments: {
        Row: {
          id: string;
          year: number;
          name: string;
          status: TournamentStatus;
          event_pin: string;
          event_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          year: number;
          name: string;
          status?: TournamentStatus;
          event_pin: string;
          event_date?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tournaments"]["Insert"]>;
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["players"]["Insert"]>;
        Relationships: [];
      };
      teams: {
        Row: {
          id: string;
          tournament_id: string;
          name: string;
          player1_id: string | null;
          player2_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          name: string;
          player1_id?: string | null;
          player2_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["teams"]["Insert"]>;
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          tournament_id: string;
          name: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["groups"]["Insert"]>;
        Relationships: [];
      };
      group_members: {
        Row: {
          id: string;
          group_id: string;
          team_id: string;
          wins: number;
          losses: number;
          cup_differential: number;
        };
        Insert: {
          id?: string;
          group_id: string;
          team_id: string;
          wins?: number;
          losses?: number;
          cup_differential?: number;
        };
        Update: Partial<
          Database["public"]["Tables"]["group_members"]["Insert"]
        >;
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          tournament_id: string;
          stage: MatchStage;
          sort_order: number | null;
          team1_id: string | null;
          team2_id: string | null;
          team1_score: number | null;
          team2_score: number | null;
          winner_id: string | null;
          next_match_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          stage: MatchStage;
          sort_order?: number | null;
          team1_id?: string | null;
          team2_id?: string | null;
          team1_score?: number | null;
          team2_score?: number | null;
          winner_id?: string | null;
          next_match_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["matches"]["Insert"]>;
        Relationships: [];
      };
      photos: {
        Row: {
          id: string;
          tournament_id: string;
          storage_path: string;
          media_type: MediaType;
          uploaded_by_name: string | null;
          caption: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          storage_path: string;
          media_type?: MediaType;
          uploaded_by_name?: string | null;
          caption?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["photos"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
