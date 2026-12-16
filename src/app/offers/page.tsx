import { getActiveOffers } from "@/lib/queries";
import { OffersClient } from "@/components/OffersClient";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const offers = await getActiveOffers();
  return <OffersClient offers={offers} />;
}
