/**
 * Currency configuration for Brelio.
 *
 * Core Principle: Brelio is USDC-first.
 * - All invoices are denominated in USDC only on Solana
 * - SOL is only accepted for subscription payments (converted to USDC internally)
 */

export const CURRENCY = {
  /** The only supported invoice currency */
  INVOICE: 'USDC',

  /** The only supported network */
  NETWORK: 'Solana',

  /** Currencies accepted for subscription payments */
  SUBSCRIPTION_PAYMENTS: ['USDC', 'SOL'] as const,

  /** USDC token mint address on Solana mainnet */
  USDC_MINT: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
} as const;

/**
 * Format currency amount for display
 */
export function formatCurrency(amount: number, currency: string = CURRENCY.INVOICE): string {
  return `${amount.toFixed(2)} ${currency}`;
}

/**
 * Format currency amount with dollar sign for USDC
 */
export function formatUSDC(amount: number): string {
  return `$${amount.toFixed(2)} USDC`;
}

/**
 * Key messaging for currency-related UI
 */
export const CURRENCY_MESSAGING = {
  INVOICE_CURRENCY: 'All invoices are issued in USDC on the Solana network',
  STABLE_PRICING: 'Stable pricing, predictable accounting, no volatility',
  SOL_SUBSCRIPTION: 'You may pay your subscription with SOL if you prefer, but invoices are always USDC',
  FOCUS: 'Brelio focuses on simplicity and reliability for businesses',
} as const;
