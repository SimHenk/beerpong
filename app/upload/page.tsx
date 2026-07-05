import { UploadForm } from "@/components/upload-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function UploadPage({
  searchParams,
}: {
  searchParams: Promise<{ pin?: string }>;
}) {
  const { pin } = await searchParams;

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Dela en bild</CardTitle>
        </CardHeader>
        <CardContent>
          <UploadForm initialPin={pin ?? ""} />
        </CardContent>
      </Card>
    </div>
  );
}
