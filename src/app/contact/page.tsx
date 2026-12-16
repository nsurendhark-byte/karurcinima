import { getAllTheatreGroups } from "@/lib/queries";
import { ContactClient } from "@/components/ContactClient";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const groups = getAllTheatreGroups();
  return <ContactClient groups={groups} />;
}
