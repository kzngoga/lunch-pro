import { ManagerToday } from "@/components/manager/today";
import { MyLunchToday } from "@/components/my-lunch-today";
import { requireViewer } from "@/lib/viewer";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const viewer = await requireViewer();
  if (viewer.role !== "manager") return <MyLunchToday viewer={viewer} active="/" />;
  const { date } = await searchParams;
  return <ManagerToday date={typeof date === "string" ? date : undefined} />;
}
