import { getActiveOffers } from "@/lib/queries";
import { OffersClient } from "@/components/OffersClient";

export const dynamic = "force-dynamic";

export default function OffersPage() {
  const offers = getActiveOffers();
  return <OffersClient offers={offers} />;
}
