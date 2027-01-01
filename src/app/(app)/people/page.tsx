import type { Metadata } from "next";
import { listPeople } from "@/lib/users";
import { requireManagerViewer } from "@/lib/viewer";
import { CopyLink } from "./forms";
import { PeopleList } from "./people-list";

export const metadata: Metadata = { title: "People · Lunch Pro" };

export default async function PeoplePage() {
  const [, people] = await Promise.all([requireManagerViewer(), listPeople()]);
  const active = people.filter((p) => p.status === "active").length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">People</h1>
          <p className="text-muted-foreground">{active} active {active === 1 ? "person" : "people"}</p>
        </div>
        <CopyLink />
      </div>
      <PeopleList people={people} />
    </div>
  );
}
