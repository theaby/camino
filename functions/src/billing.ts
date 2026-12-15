/** The Pub/Sub topic the $5 budget publishes to. The budget must be connected to this exact topic. */
export const BUDGET_TOPIC = 'billing-budget'

/** The fields Camino reads from a Cloud Billing budget notification. */
export type BudgetNotification = {
  budgetDisplayName: string
  costAmount: number
  budgetAmount: number
  currencyCode: string
}

/**
 * Reads a budget notification from the Pub/Sub message's JSON. Returns null when the message
 * isn't one, so a stray test message can't switch billing off.
 */
export function parseBudgetNotification(json: unknown): BudgetNotification | null {
  if (typeof json !== 'object' || json === null) return null
  const data = json as Record<string, unknown>
  const costAmount = data.costAmount
  const budgetAmount = data.budgetAmount
  if (typeof costAmount !== 'number' || !Number.isFinite(costAmount)) return null
  if (typeof budgetAmount !== 'number' || !Number.isFinite(budgetAmount) || budgetAmount <= 0) return null
  return {
    budgetDisplayName: typeof data.budgetDisplayName === 'string' ? data.budgetDisplayName : '',
    costAmount,
    budgetAmount,
    currencyCode: typeof data.currencyCode === 'string' ? data.currencyCode : '',
  }
}

/** Billing is switched off once this month's actual cost reaches the budget (100%). */
export function overBudget(notification: BudgetNotification): boolean {
  return notification.costAmount >= notification.budgetAmount
}
