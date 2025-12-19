export interface User {
  id: string;
  email: string;
  companyName?: string;
  country?: string;
  subscriptionPlan: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: User;
}

export interface Wallet {
  id: string;
  address: string;
  label?: string;
  isPrimary: boolean;
  createdAt: string;
}

export type InvoiceStatus = 'Pending' | 'Paid' | 'Expired' | 'Cancelled';

export interface Invoice {
  id: string;
  shortCode: string;
  title: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  clientName?: string;
  clientEmail?: string;
  notes?: string;
  walletAddress: string;
  expiresAt: string;
  paidAt?: string;
  createdAt: string;
  transaction?: Transaction;
}

export interface InvoiceListItem {
  id: string;
  shortCode: string;
  title: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  clientName?: string;
  expiresAt: string;
  paidAt?: string;
  createdAt: string;
}

export interface PublicInvoice {
  shortCode: string;
  title: string;
  amount: number;
  currency: string;
  status: string;
  walletAddress: string;
  expiresAt: string;
  clientName?: string;
}

export interface Transaction {
  txSignature: string;
  amount: number;
  senderAddress?: string;
  confirmedAt?: string;
}

export interface DashboardStats {
  totalReceived: number;
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  expiredInvoices: number;
  recentInvoices: RecentInvoice[];
}

export interface RecentInvoice {
  id: string;
  shortCode: string;
  title: string;
  amount: number;
  status: string;
  createdAt: string;
}

export interface PlanFeatures {
  /** USDC invoice payments - always true (Brelio only supports USDC invoices) */
  usdc: boolean;
  /** Allow paying subscription with SOL (converted to USDC internally) */
  sol: boolean;
  customBranding: boolean;
  autoConfirmation: boolean;
  emailNotifications: boolean;
  csvExport: boolean;
  multiWallet: boolean;
  webhooksApi: boolean;
  invoiceMetadata: boolean;
  advancedAnalytics: boolean;
  multiUser: boolean;
  multiOrg: boolean;
  teamRoles: boolean;
  autoReminders: boolean;
  sla: boolean;
  customIntegrations: boolean;
  dedicatedSupport: boolean;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  invoiceLimit: number;
  isUnlimited: boolean;
  sortOrder: number;
  isCustom: boolean;
  description?: string;
  targetAudience?: string;
  features: PlanFeatures;
  supportLevel: string;
}

export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'expired' | 'trialing';
export type BillingCycle = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  planId: string;
  planName: string;
  planSlug: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  startDate: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
  endedAt?: string;
  createdAt: string;
}

export interface CurrentSubscription {
  subscriptionId?: string;
  planName: string;
  planSlug: string;
  status: string;
  billingCycle: string;
  amount: number;
  currency: string;
  currentPeriodEnd?: string;
  invoiceLimit: number;
  isUnlimited: boolean;
  invoicesUsedThisMonth: number;
  features: PlanFeatures;
}

export interface UsageInfo {
  invoicesUsed: number;
  invoiceLimit: number;
  isUnlimited: boolean;
}

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  lastUsedAt?: string;
  requestCount: number;
  createdAt: string;
  expiresAt?: string;
}

export interface ApiKeyCreated {
  id: string;
  name: string;
  apiKey: string;
  keyPrefix: string;
  createdAt: string;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  failureCount: number;
  lastTriggeredAt?: string;
  lastSuccessAt?: string;
  createdAt: string;
}

export interface WebhookWithSecret extends Webhook {
  secret: string;
}

export interface WebhookDelivery {
  id: string;
  eventType: string;
  statusCode: number;
  success: boolean;
  attempts: number;
  createdAt: string;
  deliveredAt?: string;
}
