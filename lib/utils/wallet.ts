/**
 * Wallet utility functions for handling vendor earnings and charges
 */

const CHARGE_PER_10_SALES = 200; // 200 Naira per 10 sales
const MIN_SALES_FOR_CHARGE = 2; // Only charge if more than 2 sales

/**
 * Calculate the charge for a given number of sales in a day
 * Rules:
 * - Only charge if sales > 2
 * - Charge 200 Naira per every 10 sales (rounded down)
 * - Example: 2 sales = 0, 10 sales = 200, 15 sales = 200, 20 sales = 400
 */
export function calculateDailyCharge(salesCount: number): number {
  if (salesCount <= MIN_SALES_FOR_CHARGE) {
    return 0;
  }
  
  // Calculate charge: 200 Naira per every 10 sales (rounded down)
  const chargeMultiplier = Math.floor(salesCount / 10);
  return chargeMultiplier * CHARGE_PER_10_SALES;
}

/**
 * Calculate net earnings after charges
 */
export function calculateNetEarnings(revenue: number, charges: number): number {
  return Math.max(0, revenue - charges);
}

