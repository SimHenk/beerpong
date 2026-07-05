import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GroupStandings } from "@/components/group-standings";
import { BracketView } from "@/components/bracket-view";
import { cn } from "@/lib/utils";

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await searchParams;
  const supabase = await createClient();

  const { data: tournaments } = await supabase
    .from("tournaments")
    .select("*")
    .eq("status", "completed")
    .order("year", { ascending: false });

  if (!tournaments || tournaments.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Arkivet är tomt</h1>
        <p className="mt-2 text-muted-foreground">
          Inget arkiverat än — kika in igen efter att den första turneringen är avslutad.
        </p>
      </div>
    );
  }

  const selected =
    tournaments.find((t) => String(t.year) === year) ?? tournaments[0];

  const [{ data: teams }, { data: groups }, { data: matches }, { data: photos }] =
    await Promise.all([
      supabase.from("teams").select("*").eq("tournament_id", selected.id),
      supabase
        .from("groups")
        .select("*")
        .eq("tournament_id", selected.id)
        .order("name"),
      supabase.from("matches").select("*").eq("tournament_id", selected.id),
      supabase
        .from("photos")
        .select("*")
        .eq("tournament_id", selected.id)
        .order("created_at", { ascending: false }),
    ]);

  const { data: groupMembers } = await supabase
    .from("group_members")
    .select("*")
    .in("group_id", (groups ?? []).map((g) => g.id));

  const teamName = (id: string | null) =>
    id ? teams?.find((t) => t.id === id)?.name ?? "Ej klart" : "Ej klart";

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Arkivet</h1>

      <div className="mb-10 flex flex-wrap gap-2.5 border-b border-border">
        {tournaments.map((t) => (
          <Link
            key={t.id}
            href={`/history?year=${t.year}`}
            className={cn(
              "border-b-2 px-1 py-2.5 text-sm font-bold transition-colors",
              t.id === selected.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {t.year}
          </Link>
        ))}
      </div>

      <div className="space-y-12">
        <div>
          <h2 className="mb-1 text-2xl font-semibold">{selected.name}</h2>
          <p className="mb-6 text-muted-foreground">{selected.year}</p>
        </div>

        <section>
          <h3 className="mb-4 text-xl font-semibold">Slutställning</h3>
          <GroupStandings
            groups={groups ?? []}
            groupMembers={groupMembers ?? []}
            teamName={teamName}
          />
        </section>

        <section>
          <h3 className="mb-4 text-xl font-semibold">Slutspel</h3>
          <BracketView matches={matches ?? []} teamName={teamName} />
        </section>

        <section>
          <h3 className="mb-4 text-xl font-semibold">Bildgalleri</h3>
          {photos && photos.length > 0 ? (
            <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3">
              {photos.map((photo) => {
                const { data } = supabase.storage
                  .from("tournament-photos")
                  .getPublicUrl(photo.storage_path);
                return (
                  <figure
                    key={photo.id}
                    className="break-inside-avoid overflow-hidden rounded-lg border"
                  >
                    {photo.media_type === "video" ? (
                      <video
                        src={data.publicUrl}
                        controls
                        className="w-full"
                      />
                    ) : (
                      <img
                        src={data.publicUrl}
                        alt={photo.caption ?? "Bild från turneringen"}
                        className="w-full"
                        loading="lazy"
                      />
                    )}
                    {(photo.caption || photo.uploaded_by_name) && (
                      <figcaption className="px-2 py-1.5 text-xs text-muted-foreground">
                        {photo.caption}
                        {photo.caption && photo.uploaded_by_name && " — "}
                        {photo.uploaded_by_name}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Inga bilder uppladdade för det här året.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
