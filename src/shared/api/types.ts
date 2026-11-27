export interface FilialRef {
  _id: string;
  name: string;
  code: string;
}

export interface Filial extends FilialRef {
  address: string;
  phone: string;
  isActive: boolean;
  openedAt: string | null;
  notes: string;
  createdAt: string;
  /** Added by the list endpoint. */
  staffCount?: number;
  purchaseCount?: number;
  lifetimeRevenue?: number;
}

/** One row of the branch comparison. */
export interface FilialStatsRow {
  _id: string;
  name: string;
  code: string;
  isActive: boolean;
  revenue: number;
  purchases: number;
  avgPurchase: number;
  bonusIssued: number;
  bonusRedeemed: number;
  newClients: number;
  warranties: number;
  staffCount: number;
  lifetimeIssued: number;
  lifetimeRedeemed: number;
  /** Bonus it issued that customers have not spent yet — context, not a bill. */
  netPosition: number;
  /** Redemptions it would have absorbed in proportion to what it issued. */
  fairShareOfRedemptions: number;
  /** Positive: the other stores owe it. Negative: it owes them. Sums to zero. */
  settlement: number;
}

export interface StaffStatsRow {
  _id: string;
  name: string;
  role: string;
  filialId: string | null;
  filialName: string | null;
  purchases: number;
  revenue: number;
  bonusIssued: number;
  redemptions: number;
  redeemedAmount: number;
  adjustments: number;
  adjustedAmount: number;
  warranties: number;
}

export interface ClientRef {
  _id: string;
  firstName: string;
  lastName?: string;
  phone?: string;
}

export interface Client extends ClientRef {
  birthYear: number | null;
  /** Where they registered. Their bonus wallet works at every filial. */
  homeFilial: FilialRef | null;
  source: 'instagram' | 'referral' | 'walk_in' | 'other';
  referredBy: ClientRef | null;
  referralCode: string;
  bonusBalance: number;
  bonusEarnedTotal: number;
  bonusSpentTotal: number;
  totalSpent: number;
  purchaseCount: number;
  notes: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface Purchase {
  _id: string;
  client: ClientRef;
  /** The store that made the sale. */
  filial: FilialRef | string | null;
  productName: string;
  amount: number;
  purchasedAt: string;
  cashbackPct: number;
  referralSharePct: number;
  cashbackPool: number;
  clientCashback: number;
  referrerCashback: number;
  referrer: ClientRef | null;
  note: string;
  isReversed: boolean;
  createdAt: string;
}

export type LedgerType =
  | 'purchase_cashback'
  | 'referral_cashback'
  | 'redemption'
  | 'adjustment'
  | 'reversal'
  | 'signup_bonus';

export interface LedgerEntry {
  _id: string;
  client: ClientRef | string;
  /** The store responsible: where it was earned, or where it was spent. */
  filial: FilialRef | string | null;
  amount: number;
  type: LedgerType;
  description: string;
  balanceAfter: number;
  relatedClient: ClientRef | null;
  createdAt: string;
}

export interface Settings {
  _id: string;
  businessName: string;
  totalCashbackPct: number;
  referralClientSharePct: number;
  referralEnabled: boolean;
  signupBonus: number;
  minPurchaseAmount: number;
  roundBonusTo: number;
  currency: string;
  updatedAt: string;

  // Warranty
  warrantyEnabled: boolean;
  defaultWarrantyMonths: number;
  returnWindowDays: number;
  warrantyTerms: string;
  allowOnlineClaims: boolean;

  // SMS
  smsEnabled: boolean;
  smsOnWarranty: boolean;
  smsOnPurchase: boolean;
  smsOnRedeem: boolean;
  smsTemplates: { warranty: string; purchase: string; redeem: string };
  portalUrl: string;
}

export type ClaimType = 'return' | 'repair' | 'replace';
export type ClaimStatus = 'open' | 'in_progress' | 'resolved' | 'rejected';
export type WarrantyStatus = 'active' | 'claimed' | 'void';

export interface WarrantyClaim {
  _id: string;
  type: ClaimType;
  status: ClaimStatus;
  reason: string;
  openedBy: 'client' | 'staff';
  openedAt: string;
  resolution: string;
  resolvedAt: string | null;
}

export interface Warranty {
  _id: string;
  number: string;
  filial: FilialRef | string | null;
  purchase: string | { _id: string; productName: string; amount: number; purchasedAt: string };
  client: ClientRef | string;
  productName: string;
  serialNumber: string;
  purchaseAmount: number;
  months: number;
  startsAt: string;
  expiresAt: string;
  returnUntil: string | null;
  terms: string;
  status: WarrantyStatus;
  voidReason: string;
  claims: WarrantyClaim[];
  notes: string;
  createdAt: string;
  /** Derived server-side so both sites agree on "expired". */
  isExpired: boolean;
  returnOpen: boolean;
  daysLeft: number;
}

/** What the public (no-login) warranty check returns. */
export interface PublicWarranty {
  number: string;
  productName: string;
  serialNumber: string;
  customerName: string;
  months: number;
  startsAt: string;
  expiresAt: string;
  returnUntil: string | null;
  status: WarrantyStatus;
  terms: string;
  isExpired: boolean;
  returnOpen: boolean;
  daysLeft: number;
  openClaims: number;
}

export type SmsKind = 'warranty' | 'purchase' | 'bonus' | 'pin' | 'claim' | 'manual';
export type SmsStatus = 'sent' | 'failed' | 'skipped';

export interface SmsMessage {
  _id: string;
  to: string;
  body: string;
  kind: SmsKind;
  status: SmsStatus;
  provider: string;
  providerMessageId: string;
  error: string;
  client: ClientRef | null;
  createdAt: string;
}

export interface StatsOverview {
  range: { days: number; since: string };
  /** Null when the figures cover every filial. */
  filialId: string | null;
  totals: {
    clients: number;
    activeClients: number;
    referredClients: number;
    revenue: number;
    purchases: number;
    revenueInRange: number;
    purchasesInRange: number;
    bonusIssued: number;
    bonusRedeemed: number;
    bonusLiability: number;
    /** When scoped to one filial, bonusLiability is that store's net position. */
    liabilityIsNetPosition: boolean;
    avgPurchase: number;
  };
  series: { date: string; revenue: number; purchases: number; bonusIssued: number; bonusRedeemed: number }[];
  topClients: (ClientRef & { totalSpent: number; bonusBalance: number; purchaseCount: number })[];
  topReferrers: { _id: string; friends: number; firstName: string; lastName?: string; phone?: string; bonusBalance: number }[];
  sourceSplit: { source: string; count: number }[];
}

export interface StaffUser {
  _id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'manager' | 'staff';
  filial: FilialRef | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuditRow {
  _id: string;
  actorName: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string;
  meta: Record<string, unknown>;
  ip: string;
  createdAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface ClientPortalData {
  profile: {
    id: string;
    firstName: string;
    lastName?: string;
    phone: string;
    birthYear: number | null;
    referralCode: string;
    referredBy: ClientRef | null;
    memberSince: string;
  };
  balance: number;
  stats: {
    earned: number;
    spent: number;
    totalSpent: number;
    purchaseCount: number;
    friendCount: number;
    friendEarnings: number;
  };
  purchases: Omit<Purchase, 'client' | 'referrer'>[];
  ledger: LedgerEntry[];
  friends: { _id: string; firstName: string; lastName?: string; purchaseCount: number; createdAt: string }[];
  rules: {
    businessName: string;
    currency: string;
    totalCashbackPct: number;
    referralClientSharePct: number;
    referralEnabled: boolean;
    warrantyEnabled: boolean;
    allowOnlineClaims: boolean;
  };
}
