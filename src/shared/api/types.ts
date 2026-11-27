export interface ClientRef {
  _id: string;
  firstName: string;
  lastName?: string;
  phone?: string;
}

export interface Client extends ClientRef {
  birthYear: number | null;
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
  role: 'owner' | 'admin' | 'staff';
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
