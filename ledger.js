// Pure month maths. No DOM, no storage.

export const TARGETS = { need: 0.5, want: 0.3, saving: 0.2 }

export function currentMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

export function monthKey(date) {
  return String(date).slice(0, 7)
}

export function shiftMonth(key, delta) {
  const [year, month] = key.split("-").map(Number)
  return currentMonth(new Date(year, month - 1 + delta, 1))
}

export function monthLabel(key) {
  const [year, month] = key.split("-").map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  })
}

export function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount) || 0))
}

function sumType(rows, type) {
  return rows.filter((row) => row.type === type).reduce((total, row) => total + row.amount, 0)
}

/** Numbers for one YYYY-MM. Shares are null when income is 0. */
export function summarize(entries, month) {
  const rows = entries.filter((row) => monthKey(row.date) === month)
  const income = sumType(rows, "income")
  const needs = sumType(rows, "need")
  const wants = sumType(rows, "want")
  const savings = sumType(rows, "saving")
  const share = (amount) => (income > 0 ? amount / income : null)

  return {
    count: rows.length,
    income,
    needs,
    wants,
    savings,
    spent: needs + wants,
    left: income - needs - wants - savings,
    shares: {
      need: share(needs),
      want: share(wants),
      saving: share(savings),
    },
    targets: TARGETS,
  }
}

/** empty | under | on | over, compared with the 50/30/20 target. */
export function meterState(share, target) {
  if (share == null) return "empty"
  if (share > target + 0.005) return "over"
  if (share + 0.005 < target) return "under"
  return "on"
}

/**
 * A student month in Coimbatore prices, so the first screen has a story:
 * rent pushes needs over 50%, wants stay quiet, savings land a little short.
 */
export function sampleEntries(month) {
  const day = (n) => `${month}-${String(n).padStart(2, "0")}`
  return [
    { id: "sample-income-family", date: day(1), type: "income", label: "Family transfer", amount: 12000 },
    { id: "sample-income-tutor", date: day(2), type: "income", label: "Tutoring", amount: 6000 },
    { id: "sample-need-rent", date: day(1), type: "need", label: "PG rent", amount: 7000 },
    { id: "sample-need-mess", date: day(3), type: "need", label: "Mess", amount: 2800 },
    { id: "sample-need-bus", date: day(1), type: "need", label: "Bus pass", amount: 500 },
    { id: "sample-need-mobile", date: day(5), type: "need", label: "Mobile recharge", amount: 399 },
    { id: "sample-want-snacks", date: day(8), type: "want", label: "Canteen snacks", amount: 450 },
    { id: "sample-want-movie", date: day(14), type: "want", label: "Movie", amount: 300 },
    { id: "sample-want-shirt", date: day(18), type: "want", label: "Shirt", amount: 900 },
    { id: "sample-saving", date: day(20), type: "saving", label: "Set aside", amount: 3000 },
  ]
}
