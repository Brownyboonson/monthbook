import test from "node:test"
import assert from "node:assert/strict"
import {
  currentMonth,
  formatINR,
  meterState,
  monthKey,
  sampleEntries,
  shiftMonth,
  summarize,
} from "./ledger.js"

test("month keys move across the year boundary", () => {
  assert.equal(monthKey("2026-12-05"), "2026-12")
  assert.equal(shiftMonth("2026-12", 1), "2027-01")
  assert.equal(shiftMonth("2026-01", -1), "2025-12")
  assert.equal(currentMonth(new Date(2026, 11, 5)), "2026-12")
})

test("rupees format with the Indian grouping", () => {
  assert.equal(formatINR(10699), "₹10,699")
  assert.equal(formatINR(2651), "₹2,651")
})

test("sample month: rent over 50%, wants quiet, savings a little short", () => {
  const summary = summarize(sampleEntries("2026-12"), "2026-12")
  assert.equal(summary.income, 18000)
  assert.equal(summary.needs, 10699)
  assert.equal(summary.wants, 1650)
  assert.equal(summary.savings, 3000)
  assert.equal(summary.spent, 12349)
  assert.equal(summary.left, 2651)
  assert.equal(meterState(summary.shares.need, summary.targets.need), "over")
  assert.equal(meterState(summary.shares.want, summary.targets.want), "under")
  assert.equal(meterState(summary.shares.saving, summary.targets.saving), "under")
})

test("another month is not included, and zero income has no share", () => {
  const entries = [
    { date: "2026-11-02", type: "need", label: "Tea", amount: 20 },
    { date: "2026-12-02", type: "income", label: "Stipend", amount: 1000 },
  ]
  const november = summarize(entries, "2026-11")
  assert.equal(november.income, 0)
  assert.equal(november.needs, 20)
  assert.equal(november.left, -20)
  assert.equal(november.shares.need, null)
  assert.equal(meterState(null, 0.5), "empty")
})

test("a share within half a percent of the target counts as on it", () => {
  assert.equal(meterState(0.5, 0.5), "on")
  assert.equal(meterState(0.504, 0.5), "on")
  assert.equal(meterState(0.51, 0.5), "over")
})
