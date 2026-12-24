import { MyLunchToday } from "@/components/my-lunch-today";
import { requireViewer } from "@/lib/viewer";

export default async function MyLunchPage() {
  return <MyLunchToday viewer={await requireViewer()} active="/my-lunch" />;
}
