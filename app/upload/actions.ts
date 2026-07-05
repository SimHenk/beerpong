"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export type UploadState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export async function uploadPhoto(
  _prevState: UploadState,
  formData: FormData
): Promise<UploadState> {
  const pin = String(formData.get("pin") ?? "").trim();
  const uploaderName = String(formData.get("name") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim();
  const file = formData.get("file");

  if (!/^\d{4}$/.test(pin)) {
    return { status: "error", message: "Ange den 4-siffriga PIN-koden." };
  }
  if (!uploaderName) {
    return { status: "error", message: "Ange ditt namn." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Välj en bild eller video att ladda upp." };
  }

  const supabase = createAdminClient();

  // The PIN is the only gate for guest uploads — validate it server-side
  // against an active tournament rather than trusting the query param.
  const { data: tournament } = await supabase
    .from("tournaments")
    .select("*")
    .eq("event_pin", pin)
    .in("status", ["group_stage", "knockout"])
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!tournament) {
    return { status: "error", message: "PIN-koden matchar ingen pågående turnering." };
  }

  const mediaType = file.type.startsWith("video/") ? "video" : "image";
  const extension = file.name.split(".").pop() ?? "bin";
  const storagePath = `${tournament.id}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("tournament-photos")
    .upload(storagePath, file, { contentType: file.type });

  if (uploadError) {
    return { status: "error", message: "Uppladdningen misslyckades. Försök igen." };
  }

  const { error: insertError } = await supabase.from("photos").insert({
    tournament_id: tournament.id,
    storage_path: storagePath,
    media_type: mediaType,
    uploaded_by_name: uploaderName,
    caption: caption || null,
  });

  if (insertError) {
    return { status: "error", message: "Något gick fel. Försök igen." };
  }

  return { status: "success", message: "Uppladdat! Tack för att du delar." };
}
