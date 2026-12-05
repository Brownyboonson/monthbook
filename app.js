import {
  currentMonth,
  formatINR,
  meterState,
  monthKey,
  monthLabel,
  sampleEntries,
  shiftMonth,
  summarize,
} from "./ledger.js"

const STORAGE_KEY = "monthbook.v1"
const TYPE_LABEL = { income: "Income", need: "Need", want: "Want", saving: "Saved" }
const METER_COPY = {
  need: ["Needs", "Rent, mess, bus fare, recharge."],
  want: ["Wants", "Snacks, a movie, a shirt."],
  saving: ["Saved", "Money you kept out of spending."],
}

const $ = (id) => document.getElementById(id)

let month = currentMonth()
let clearArmed = false
let entries = load()

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    if (!Array.isArray(parsed)) return []
    return parsed.filter((row) => row && row.date && row.label && typeof row.amount === "number" && row.type in TYPE_LABEL)
  } catch {
    return []
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function render() {
  const summary = summarize(entries, month)
  $("month-label").textContent = monthLabel(month)
  $("date").value = month === currentMonth() ? new Date().toISOString().slice(0, 10) : `${month}-01`

  if (summary.count === 0) {
    $("hero-kicker").textContent = monthLabel(month)
    $("hero-num").textContent = "Nothing yet"
    $("hero-sub").textContent = "Add income first. The split is 50% needs, 30% wants, 20% saved."
  } else {
    $("hero-kicker").textContent = "Left over"
    $("hero-num").textContent = formatINR(summary.left)
    const incomeBit = summary.income > 0 ? `Income ${formatINR(summary.income)}` : "No income logged"
    $("hero-sub").textContent = `${incomeBit} · spent ${formatINR(summary.spent)} · saved ${formatINR(summary.savings)}`
  }

  const meters = $("meters")
  meters.replaceChildren()
  for (const key of ["need", "want", "saving"]) {
    meters.append(meter(key, summary))
  }

  const list = $("list")
  const rows = entries
    .filter((row) => monthKey(row.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date) || a.label.localeCompare(b.label))
  list.replaceChildren()
  if (rows.length === 0) {
    const item = document.createElement("li")
    item.className = "empty"
    item.textContent = "No lines in this month."
    list.append(item)
    return
  }
  for (const row of rows) list.append(line(row))
}

function meter(key, summary) {
  const share = summary.shares[key]
  const target = summary.targets[key]
  const state = meterState(share, target)
  const card = document.createElement("article")
  card.className = `meter ${state}`

  const top = document.createElement("div")
  top.className = "meter-top"
  const name = document.createElement("span")
  name.textContent = METER_COPY[key][0]
  const amount = document.createElement("span")
  amount.textContent = formatINR(summary[key === "need" ? "needs" : key === "want" ? "wants" : "savings"])
  top.append(name, amount)

  const track = document.createElement("div")
  track.className = "track"
  const fill = document.createElement("div")
  fill.className = "fill"
  const width = share == null ? 0 : Math.min(share, 1) * 100
  fill.style.width = `${width}%`
  const tick = document.createElement("div")
  tick.className = "tick"
  tick.style.left = `${target * 100}%`
  tick.title = `Target ${Math.round(target * 100)}%`
  track.append(fill, tick)

  const note = document.createElement("div")
  note.className = "meter-note"
  const hint = document.createElement("span")
  hint.textContent = METER_COPY[key][1]
  const status = document.createElement("span")
  if (share == null) status.textContent = "Add income to compare"
  else {
    const pct = Math.round(share * 100)
    const word = state === "over" ? "over" : state === "under" ? "under" : "on"
    status.textContent = `${pct}% of income · ${word} ${Math.round(target * 100)}%`
  }
  note.append(hint, status)

  card.append(top, track, note)
  return card
}

function line(row) {
  const item = document.createElement("li")
  const kind = document.createElement("span")
  kind.className = "kind"
  kind.textContent = TYPE_LABEL[row.type]
  const label = document.createElement("span")
  label.textContent = row.label
  const amount = document.createElement("span")
  amount.className = "amount"
  amount.textContent = formatINR(row.amount)
  const remove = document.createElement("button")
  remove.type = "button"
  remove.className = "remove"
  remove.textContent = "Remove"
  remove.addEventListener("click", () => {
    entries = entries.filter((other) => other.id !== row.id)
    save()
    render()
  })
  item.append(kind, label, amount, remove)
  return item
}

function showError(message) {
  $("error").textContent = message
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault()
  const label = $("label").value.trim()
  const amount = Number($("amount").value)
  const date = $("date").value
  const type = new FormData(event.currentTarget).get("type")
  if (!label) return showError("Add a name.")
  if (!Number.isFinite(amount) || amount <= 0) return showError("Enter an amount greater than zero.")
  if (!date || monthKey(date) !== month) return showError("Use a date in this month, or switch months.")
  entries.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    date,
    type,
    label,
    amount: Math.round(amount),
  })
  save()
  event.currentTarget.reset()
  $("form").elements.type.value = type
  showError("")
  clearArmed = false
  $("clear").textContent = "Clear this month"
  render()
})

function armClear(label) {
  clearArmed = false
  $("clear").textContent = label
}

$("prev").addEventListener("click", () => {
  month = shiftMonth(month, -1)
  armClear("Clear this month")
  render()
})

$("next").addEventListener("click", () => {
  month = shiftMonth(month, 1)
  armClear("Clear this month")
  render()
})

$("sample").addEventListener("click", () => {
  entries = entries.filter((row) => monthKey(row.date) !== month).concat(sampleEntries(month))
  save()
  armClear("Clear this month")
  showError("")
  render()
})

$("clear").addEventListener("click", () => {
  if (!clearArmed) {
    clearArmed = true
    $("clear").textContent = "Click again to clear"
    return
  }
  entries = entries.filter((row) => monthKey(row.date) !== month)
  save()
  armClear("Clear this month")
  render()
})

render()
