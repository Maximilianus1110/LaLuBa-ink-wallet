export type StampEventType =
  | "created"
  | "stamp_added"
  | "stamp_removed"
  | "reward_redeemed";

export type StampEventSource = "qr_nfc" | "studio_admin" | "web_demo";

export interface StampEvent {
  id: string;
  type: StampEventType;
  source: StampEventSource;
  delta: number;
  stampsAfter: number;
  note: string;
  timestamp: string;
}

export type WalletSyncStatus = "demo" | "synced" | "error";

export interface StampCard {
  id: string;
  code: string;
  customerName: string;
  instagramHandle?: string;
  email?: string;
  stamps: number;
  totalTattoos: number;
  rewardsRedeemed: number;
  createdAt: string;
  updatedAt: string;
  lastStampAt?: string;
  walletSyncStatus: WalletSyncStatus;
  walletObjectId?: string;
  walletLastError?: string;
  history: StampEvent[];
}

export interface WalletStoreData {
  studioToken: string;
  studioTokenUpdatedAt: string;
  cards: StampCard[];
}

export interface PublicCardResponse {
  card: StampCard;
  googleWalletConfigured: boolean;
  saveToWalletUrl: string | null;
  demoModeReason?: string;
}
