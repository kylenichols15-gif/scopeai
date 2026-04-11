import { ScopeItem, EstimateLine } from "@/types/job";

export interface ScopeGap {
  type: "scope_no_estimate" | "estimate_no_scope";
  room: string;
  trade: string;
  description: string;
}

export function checkScopeEstimateGaps(
  scopeItems: ScopeItem[],
  estimateLines: EstimateLine[]
): ScopeGap[] {
  const gaps: ScopeGap[] = [];

  // Check for scope items with no matching estimate line
  // Group scope items by room and look for estimate coverage
  const scopeRoomTrades = new Map<string, Set<string>>();
  for (const item of scopeItems) {
    const key = item.room;
    if (!scopeRoomTrades.has(key)) scopeRoomTrades.set(key, new Set());
    scopeRoomTrades.get(key)!.add(item.trade);
  }

  // Check which rooms have scope items but few/no estimate lines
  // We compare by checking if any estimate line description references the room
  const estimateDescriptions = estimateLines.map((l) =>
    l.description.toLowerCase()
  );

  for (const item of scopeItems) {
    // Skip general/all-areas items
    if (item.room === "All Areas") continue;

    // Look for an estimate line that seems to cover this scope item
    const roomLower = item.room.toLowerCase();
    const tradeLower = item.trade.toLowerCase();
    const actionLower = item.action.toLowerCase();
    const descWords = item.description.toLowerCase().split(" ").filter(w => w.length > 3);

    // Check if any estimate line contains key words from this scope item
    const hasMatch = estimateLines.some((line) => {
      const lineDesc = line.description.toLowerCase();
      // Match if the estimate line contains at least 2 key words from the scope description
      const matchingWords = descWords.filter((w) => lineDesc.includes(w));
      return matchingWords.length >= 2;
    });

    if (!hasMatch && item.action !== "Inspect") {
      gaps.push({
        type: "scope_no_estimate",
        room: item.room,
        trade: item.trade,
        description: `Scope item "${item.description}" in ${item.room} has no matching estimate line`,
      });
    }
  }

  return gaps;
}
