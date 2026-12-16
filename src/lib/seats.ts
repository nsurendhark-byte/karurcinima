export type SeatCategory = "EXECUTIVE" | "GOLD" | "RECLINER" | "COUPLE";

export interface SeatDefinition {
  label: string;
  row: string;
  number: number;
  category: SeatCategory;
  price: number;
  isAisleAfter: boolean;
  isCouple: boolean;
}

export interface ShowPricing {
  base_price: number;
  gold_price: number;
  recliner_price: number;
  couple_price: number;
}

export function generateSeatLayout(
  totalRows: number,
  seatsPerRow: number,
  supportsCoupleSeats: boolean,
  pricing: ShowPricing
): SeatDefinition[] {
  const seats: SeatDefinition[] = [];
  const rowLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const aisleIndex = Math.floor(seatsPerRow / 2);

  for (let r = 0; r < totalRows; r++) {
    const rowChar = rowLetters[r] || `R${r + 1}`;
    const isReclinerRow = r >= totalRows - 2;
    const isCoupleRow = Boolean(supportsCoupleSeats && pricing.couple_price > 0 && r === totalRows - 1);
    const isGoldRow = !isReclinerRow && r >= Math.floor(totalRows * 0.35);

    if (isCoupleRow) {
      const coupleCount = Math.floor(seatsPerRow / 2);
      for (let c = 1; c <= coupleCount; c++) {
        seats.push({
          label: `${rowChar}${c * 2 - 1}-${c * 2}`,
          row: rowChar,
          number: c,
          category: "COUPLE",
          price: pricing.couple_price,
          isAisleAfter: c === Math.floor(coupleCount / 2),
          isCouple: true,
        });
      }
      continue;
    }

    const category: SeatCategory = isReclinerRow ? "RECLINER" : isGoldRow ? "GOLD" : "EXECUTIVE";
    const price =
      category === "RECLINER"
        ? pricing.recliner_price
        : category === "GOLD"
          ? pricing.gold_price
          : pricing.base_price;

    for (let s = 1; s <= seatsPerRow; s++) {
      seats.push({
        label: `${rowChar}${s}`,
        row: rowChar,
        number: s,
        category,
        price,
        isAisleAfter: s === aisleIndex,
        isCouple: false,
      });
    }
  }
  return seats;
}

export function computeBookingTotals(seatPrices: number[], discountAmount = 0) {
  const subtotal = seatPrices.reduce((sum, p) => sum + p, 0);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const convenienceFee = Math.round(seatPrices.length * 20);
  const taxAmount = Math.round(convenienceFee * 0.18);
  const totalAmount = discountedSubtotal + convenienceFee + taxAmount;
  return {
    subtotal,
    discountAmount,
    convenienceFee,
    taxAmount,
    totalAmount,
  };
}
