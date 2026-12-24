import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <>
      <header className="bg-foreground px-4 py-4 text-background sm:px-12">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col justify-center gap-2 px-4 py-12 sm:px-12">
        <h1 className="text-3xl font-extrabold">Lunch Pro is being set up</h1>
        <p className="text-muted-foreground">Sign-ups and invoices are coming soon.</p>
      </main>
    </>
  );
}
