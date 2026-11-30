export type GemTransactionType = "rewarded_ad" | "purchase" | "revival" | "scouting" | "gold_exchange" | "grant" | "daily_login" | "content_unlock" | "achievement";

export interface GemTransaction {
  id: string;
  type: GemTransactionType;
  /** Positive for credits and negative for spending. */
  amount: number;
  day: number;
  note: string;
}

export interface VerifiedGemCredit {
  transactionId: string;
  source: "purchase" | "grant";
  gems: number;
  verified: boolean;
  note?: string;
}

/** Adapter boundary for a app-store billing SDK. */
export interface GemAcquisitionProvider {
  purchaseGemPack(productId: string): Promise<VerifiedGemCredit>;
}
