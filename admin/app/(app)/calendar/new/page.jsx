import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import EventEditor from "@/components/EventEditor";

export default async function AddSessionPage() {
  const { allowed, profile } = await requireStaff();
  if (!allowed || !canWriteContent(profile.role)) redirect("/calendar");
  return <EventEditor profile={profile} />;
}
