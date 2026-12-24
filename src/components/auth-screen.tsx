import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <header className="bg-foreground px-4 py-6 text-background">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4">
          <Logo />
          <h1 className="text-3xl leading-tight font-extrabold">{title}</h1>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">{children}</main>
    </>
  );
}
