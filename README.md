# Monthbook

A month ledger that stays in the browser. Income, needs, wants, and money set aside, set against a 50/30/20 split.

Needs are half of income, wants are 30%, saved is 20%. The marks are a guide. Rent in a PG will push needs over, and that is the point of seeing it.

## Run it

From this folder:

```bash
python3 -m http.server 8765
```

Open http://localhost:8765. The page is also published at https://brownyboonson.github.io/monthbook/.

There is no build step and no account. Lines are kept in `localStorage` on this browser only.

## Sample month

**Load sample month** fills the month you are looking at and replaces whatever was already there. The sample is a student month:

| | |
| --- | --- |
| Income | ₹18,000 (family transfer and tutoring) |
| Needs | ₹10,699, which is 59% of income, over the 50% mark |
| Wants | ₹1,650, which is 9%, under the 30% mark |
| Saved | ₹3,000, which is 17%, a little under 20% |
| Left over | ₹2,651 |

`node --test ledger.test.js` checks those figures.

## What a line is

- **Income** — money in
- **Need** — rent, mess, bus fare, recharge
- **Want** — the rest of the spending
- **Saved** — money you kept out of spending

Left over is income minus needs, wants, and saved. Clear this month asks you to click twice.
