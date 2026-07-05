"use client";

import { useActionState, useEffect, useRef } from "react";
import { uploadPhoto, type UploadState } from "@/app/upload/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: UploadState = { status: "idle" };

export function UploadForm({ initialPin }: { initialPin: string }) {
  const [state, formAction, pending] = useActionState(
    uploadPhoto,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pin">PIN-kod</Label>
        <Input
          id="pin"
          name="pin"
          inputMode="numeric"
          maxLength={4}
          pattern="\d{4}"
          defaultValue={initialPin}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Ditt namn</Label>
        <Input id="name" name="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="caption">Bildtext (valfritt)</Label>
        <Textarea id="caption" name="caption" rows={2} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="file">Bild eller video</Label>
        <Input id="file" name="file" type="file" accept="image/*,video/*" required />
      </div>

      {state.status === "error" && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          {state.message}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Laddar upp..." : "Ladda upp"}
      </Button>
    </form>
  );
}
