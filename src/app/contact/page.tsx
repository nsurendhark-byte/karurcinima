import { getAllTheatreGroups } from "@/lib/queries";
import { ContactClient } from "@/components/ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const groups = await getAllTheatreGroups();
  return <ContactClient groups={groups} />;
}
