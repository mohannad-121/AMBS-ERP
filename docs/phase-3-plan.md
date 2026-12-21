# Phase 3: the cost of stock

For the owner and the accountant. **Built on the local branch `money-and-stock-safety` with average cost and option A. Not live.** The accountant still has to confirm decisions 1 to 3 at the end.

What was built differently from this plan:

- When somebody sends another cost for an old movement, the server does not refuse the save. It keeps the saved cost and ignores the new one, so older open pages keep working.
- Goods sent back to a vendor leave at the average cost, not at the cost of their original receipt.
- If the vendor's bill has another price than the purchase, the difference goes to cost of sales, not to the stock value.
- The one-time step does not compare totals by itself before it saves. `scripts/check-backup.mjs` does that on a backup before the new version goes live.

## The problem

AMBS keeps one cost per product: the one typed on the product today. The ledger and the stock reports multiply every movement, old and new, by that cost. When a cost changes today, last month's stock value and profit change too.

## Which cost method?

Example: **SAFETY NET 3 LAYERS 4.3 X 3.1 M (RED)**, code P-005. The prices are invented.

- October: buy 100 pieces at 90 AED = 9,000 AED
- November: buy 100 pieces at 110 AED = 11,000 AED
- December: deliver 120 pieces

You paid 20,000 AED. The question is how much of it belongs to the 120 delivered pieces, and how much to the 80 still in the store.

| Method | In simple words | Cost of the 120 delivered | Value of the 80 left | Total |
|---|---|---:|---:|---:|
| Average cost | All pieces are mixed. Each costs 20,000 / 200 = 100 | 12,000 | 8,000 | 20,000 |
| FIFO | The oldest pieces leave first: 100 at 90, then 20 at 110 | 11,200 | 8,800 | 20,000 |
| Standard cost | You fix a cost for the year, for example 95. The other 1,000 is a separate "price difference" | 11,400 | 7,600 | 19,000 + 1,000 |
| AMBS today | If the product's cost is changed to 110, every movement counts 110 | 13,200 | 8,800 | 22,000 (wrong) |

In the last row October also changes: its stock value goes from 9,000 to 11,000, although nothing happened in October.

### Recommendation: average cost

- Your nets, couplers and tubes are the same from one purchase to the next and are stored together. Nobody can tell an October piece from a November piece.
- It needs one number per product. FIFO needs a list of purchase layers for every product, and every return, scrap, transfer and production order must find the right layer.
- Standard cost needs somebody to set and review a cost for every product, and to explain the differences.
- AMBS already refuses to deliver more than the stock, and a movement always gets the time when it is saved. So the average never has to be calculated again for the past.

FIFO follows prices more closely when they move fast. **The accountant must confirm the method before any code is written.** Changing it later is a new project.

One average is kept per product or variant for the whole company, not per store. A transfer between stores then never changes the value.

## What will be built

### 1. The cost is saved on every movement line

| Movement | Cost that is saved |
|---|---|
| Vendor receipt | Price on the purchase, in AED; it changes the average |
| Delivery, scrap, stock check that finds less | The average at that moment |
| Transfer, material sent to a subcontractor | The average; the value only changes place |
| Customer return | The cost of the original delivery |
| Return to a vendor | The cost of the original receipt |
| Production | Saved cost of the materials used + labour + the subcontractor's charge |
| Opening stock, stock check that finds more | The average, or the typed cost when there is no stock yet |

- The server calculates the cost, for every user. It refuses a saved cost that is changed later.
- The ledger, stock value report, stock ageing and production analysis all read the saved cost, so they agree.
- A product without a known cost is listed as "no cost". It is not silently counted as 0.
- The cost on the product stays as a first value and for price suggestions. Changing it no longer changes the books.

### 2. Operations users

They keep receiving, making and delivering. The server adds the cost and does not send it back to them. Today their browser does receive the item costs; that stops. They still see purchase prices, because they do the buying.

### 3. Landed costs

Freight and customs become part of the cost of the goods on that purchase, without pressing "Use as item cost". Example: 1,000 AED freight on 100 pieces, and 60 are still in stock. 600 AED is added to the stock value, and 400 AED is cost of the pieces already sold. It is dated on the day of the landed cost, so older months do not move.

### 4. Money that is not protected yet

The server accepts these changes today from an office user without a role (tested): changing or deleting an old vendor advance, a landed cost or a manual journal entry.

| Record | Rule in Phase 3 |
|---|---|
| Vendor advance and refund | Never changed or deleted. "Remove" becomes "Reverse", with date and reason. Only the part not used on a bill can be reversed; for the rest, reverse the bill payment first |
| Landed cost | Never changed or deleted. "Remove" becomes "Reverse". The value goes back out of the stock and the cost of sales |
| Manual journal entry | Locked once saved. "Edit" and "Delete" become "Reverse", which adds the opposite entry; then a new, right one is made |

All three follow the rules of "Reverse payment": once only, linked to the original, with the person's name, and only for the owner, administrators and the Accounts role, checked on the server. Clear data, the worked example and demo data keep working.

### 5. Errors that are fixed in the same phase

| Error (each has a test) | Now | Right |
|---|---|---|
| Changing a cost changes older months | October changes | October stays |
| Goods received but not billed | Booked on today's date | Booked on the day of receipt, taken out on the day of the bill |
| A delivered set comes back in good condition | Its value does not come back | The value comes back |
| A new material price | Changes parts already made, and finished production orders | Both stay |
| "Use as item cost" | Also changes the value of older stock | Only this purchase |
| 100 AED landed cost over 3 equal lines | 99.99 | 100.00; the last fil goes to one line |

## Old movements: a one-time step

Old movements have no saved cost, and the old costs were never recorded. There are two ways to fill them:

| | A. Use today's product cost (recommended) | B. Rebuild from old purchase prices |
|---|---|---|
| On the day of the change | No report changes, for any month | Older months and their profit change |
| Accuracy | Same as today | Closer to the truth, but still incomplete: opening stock and typed costs have no history |
| Risk | Low | Months already reported may no longer match |

With A, every old line gets today's cost and the mark "estimated". Reports show that mark. The accountant gets a list with both values per product, and can correct the difference with one journal entry on a date they choose.

The step is safe in the same way as the rounding step:

1. It runs first on a copy of a real backup and prints the effect: stock value per product, and the ledger per month, before and after.
2. A backup is made automatically just before it.
3. It runs once. A second run changes nothing.
4. It stops without saving if a total differs from the list.

## Order of work, one local commit each

1. Average cost and saved cost on new movements, calculated on the server
2. One-time step for old movements, with the effect report
3. Ledger and reports read the saved cost; the errors above are fixed
4. Landed costs
5. Reverse for advances, landed costs and journal entries
6. Operations view, old open pages, rollback check

Tests that must pass at the end: every "known bug" is a normal test; changing a cost today changes no earlier month; stock value equals ledger account 1400 after every kind of movement; debits equal credits; an old open page can still save; the previous version can still open and save the new data, or a rollback branch is ready.

## Decisions needed before the code

1. **Accountant:** average cost, yes or no?
2. **Accountant:** old movements with today's cost (A), or rebuilt (B)?
3. **Accountant:** do labour and the subcontractor's charge stay part of the cost of a made part, as today?
4. **Owner:** may Operations keep seeing purchase prices, but not item costs?
