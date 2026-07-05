import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { signOut } from "../login/actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // /admin/login renders without this layout's chrome; everything else
  // requires a session (middleware also enforces this, this is defense in depth).
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between border-b pb-4">
        <Link href="/admin" className="font-semibold">
          Adminpanel
        </Link>
        <form action={signOut}>
          <Button variant="outline" size="sm" type="submit">
            Logga ut
          </Button>
        </form>
      </header>
      {children}
    </div>
  );
}
