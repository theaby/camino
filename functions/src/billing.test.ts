import { describe, expect, it } from 'vitest'
import { overBudget, parseBudgetNotification } from './billing'

const sample = {
  budgetDisplayName: 'Camino $5',
  alertThresholdExceeded: 1.0,
  costAmount: 5.01,
  costIntervalStart: '2026-12-01T08:00:00Z',
  budgetAmount: 5,
  budgetAmountType: 'SPECIFIED_AMOUNT',
  currencyCode: 'USD',
}

describe('parseBudgetNotification', () => {
  it('reads a Cloud Billing budget notification', () => {
    expect(parseBudgetNotification(sample)).toEqual({ budgetDisplayName: 'Camino $5', costAmount: 5.01, budgetAmount: 5, currencyCode: 'USD' })
  })

  it('ignores messages that are not budget notifications', () => {
    expect(parseBudgetNotification(null)).toBeNull()
    expect(parseBudgetNotification('hello')).toBeNull()
    expect(parseBudgetNotification({ costAmount: 9 })).toBeNull()
    expect(parseBudgetNotification({ costAmount: '9', budgetAmount: 5 })).toBeNull()
    expect(parseBudgetNotification({ costAmount: 9, budgetAmount: 0 })).toBeNull()
  })
})

describe('overBudget', () => {
  const at = (costAmount: number) => parseBudgetNotification({ ...sample, costAmount })!

  it('stays on below the budget, including at the 50% and 90% alerts', () => {
    expect(overBudget(at(0))).toBe(false)
    expect(overBudget(at(2.5))).toBe(false)
    expect(overBudget(at(4.5))).toBe(false)
    expect(overBudget(at(4.99))).toBe(false)
  })

  it('switches off once the cost reaches the budget', () => {
    expect(overBudget(at(5))).toBe(true)
    expect(overBudget(at(12.3))).toBe(true)
  })
})
