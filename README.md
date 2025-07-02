### Project Overview

Build a **two-piece toolset** that turns a raw CSV export of your Notion expense table into:

1. **A totals file** (`balances.csv`) showing how much each traveler ultimately owes (−) or is owed (+).
2. **A tiny React dashboard** that visualizes every line-item, plus the per-person balances, with color cues that make the biggest spends (and the biggest debt/credit swings) pop out at a glance.

The backend is a single Python script; the frontend is a simple Vite + React-TS app that you can serve as static files (GitHub Pages, Netlify, or Dropbox) or run locally with `npm run dev`.

---

## 1 Background & Current Data Model

You exported a CSV (example file name: **“California Trip.csv”**) with the columns below.

```text
Checkbox | Item | Total Paid | Person | Note | Pay by | Created time | Paid by
```

* **Item** – description of the cost line.
* **Total Paid** – total amount (e.g. “\$1,241.69”).
* **Person** – comma-separated list of everyone who should split this item.
* **Pay by** – the person or people who fronted the money.
* **Paid by** – duplicate / occasionally used for multi-payer lines; treat as **additional payers** if populated.

> **Assumption A** – When there are multiple names in *Pay by or Paid by*, each payer is credited *an equal share* of the total they covered.
> **Assumption B** – Currency is consistent throughout the file (USD).
> **Assumption C** – Empty “Total Paid” cells are ignored and flagged for review in the CLI output.

---

## 2 Pipeline in a Nutshell

| Step | Component                      | Purpose                                                                                                                              |
| ---- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | `python balance_calculator.py` | Read the CSV → clean & normalize → calculate debits/credits → write two output files (`items_enriched.csv`, `balances.csv`)          |
| 2    | React dashboard                | Load the two CSVs in the browser (Papa Parse) → render two interactive tables + a bar-chart summary → apply conditional color-coding |

---

## 3 Backend (Python) Design

### 3.1 File layout

```
backend/
├── balance_calculator.py   # single entry point
├── utils.py                # small helpers (currency parsing, list split, logger)
└── requirements.txt        # pandas, numpy, python-dotenv (optional), tabulate
```

### 3.2 Algorithm (per row)

1. **Parse & clean**

   ```python
   cost = parse_money(row["Total Paid"])               # $1,241.69 → 1241.69
   splitters = split_people(row["Person"])             # list[str]
   payers     = split_people(row["Pay by"]) + split_people(row["Paid by"])
   ```

2. **Debit each splitter**:

   ```
   share = cost / len(splitters)
   balances[name] -= share     for name in splitters
   ```

3. **Credit each payer** (equal fractions if >1):

   ```
   credit = cost / len(payers)
   balances[name] += credit     for name in payers
   ```

4. **Store an “enriched” copy** of the line (adds `share_each`, `num_splitters`, `num_payers`) for the frontend.

5. **Repeat** → running defaultdict(float) called `balances`.

6. **Rounding fix** – after all rows, force `sum(balances.values()) == 0` by adding any residual pennies to the first name alphabetically.

### 3.3 CLI usage

```bash
python balance_calculator.py \
  --input data/california_trip.csv \
  --items-out items_enriched.csv \
  --balances-out balances.csv \
  --currency "$"     # optional
```

*Exits non-zero if: missing columns, non-numeric totals, or the final balance does not zero out after rounding.*

### 3.4 Outputs

| File                 | Columns                                                                | Example rows                                          |
| -------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------- |
| `items_enriched.csv` | `item,total_cost,num_splitters,splitters,num_payers,payers,share_each` | “SD 晚饭+27Fog harbor,210,2,\[Carl,Betty],1,\[Zac],105” |
| `balances.csv`       | `name,net_balance`                                                     | “Zac Liu, +565.12”                                    |

---

## 4 Frontend (React-TS) Design

### 4.1 Stack & dependencies

* **Vite + React 18** (`npm create vite@latest trip-balancer -- --template react-ts`)
* **Material-UI (MUI) v6** – DataGrid for tables, Chip component for people lists
* **recharts** – BarChart for net balances
* **papaparse** – client-side CSV → JSON
* **d3-scale** – map cost → background color (optional, MUI theme also works)

### 4.2 UX at a glance

```
| Trip Balancer Dashboard  🔄 reload CSV |
------------------------------------------------------------
Items Table  🔍 filter  ⬆ sort
+----------------------------------------------------------+
| Item                   | Cost | Splitters | Payer(s) |   |
|----------------------------------------------------------|
| SD 晚饭+27Fog harbor    | 210  | Carl,B... | Zac      |  |
| Car rental             | 212  | ...       | Ethan    |  |
| SD Hotel               | 1759 | Zac,C...  | Betty    |  |
+----------------------------------------------------------+
(background shade gets darker as Cost rises; hover tooltip)
------------------------------------------------------------
Net Balances
+----------------------+------------+
| Zac Liu              | +565.12 $  |
| Betty He             | -123.09 $  |
| …                    | …          |
+----------------------+------------+
(bar chart immediately below for a quick visual)
```

### 4.3 Highlighting “expensive” items

* Compute the 80th percentile of `total_cost` after load.
* Use MUI row `sx` prop to set `backgroundColor={alpha(theme.palette.error.light, costScale(value))}` where
  `costScale` = linear scale mapping `[P80, max] → [0.2, 0.6]` alpha.
* Tooltip shows exact cost & percentile on hover.

### 4.4 Folder layout

```
frontend/
├── src/
│   ├── App.tsx            # routes & layout
│   ├── components/
│   │   ├── ItemsTable.tsx
│   │   ├── BalancesTable.tsx
│   │   └── BalancesChart.tsx
│   ├── hooks/useCsv.ts    # fetch & parse with PapaParse
│   └── types.ts           # ItemRow, BalanceRow
├── public/
│   ├── items_enriched.csv
│   └── balances.csv
└── package.json
```

*Running locally*:

```bash
cd frontend
npm install
npm run dev       # localhost:5173
```

*Deploying*:

```bash
npm run build     # static files in dist/
```

### 4.5 Nice-to-have toggles (future)

* **Currency symbol picker** (defaults to first char of `total_cost` field).
* **Person filter** dropdown → shows only lines involving that traveler.
* **Dark mode** toggle (leverages MUI theme).

---

## 5 Edge-Case & Data-Quality Notes

| Situation                                        | Handling                                                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Empty “Total Paid”                               | Script warns → row skipped.                                                                        |
| Splitter list empty                              | Warn + skip (cost can’t be allocated).                                                             |
| Payer list empty                                 | Warn + skip (nobody credited).                                                                     |
| Name typos / mismatches (“Zac Liu” vs “Zac liu”) | Convert to Title Case & strip spaces; map via a synonym dictionary you can tweak (`aliases.json`). |
| Multiple currencies                              | Abort with error until multi-currency logic added.                                                 |

---

## 6 Testing

### 6.1 Python

* `pytest` unit tests: *single-payer*, *multi-payer*, *one-person row*, *rounding sum = 0*.
* Golden-file test: run script on sample CSV, compare output hashes.

### 6.2 React

* React Testing Library – snapshot the DataGrid with mock data.
* Cypress smoke test – load CSV, ensure expensive row gets dark background.

---

## 7 Timeline Suggestion

| Day | Deliverable                                                                  |
| --- | ---------------------------------------------------------------------------- |
| 1   | Finish `balance_calculator.py`; run on sample CSV; verify `balances.csv`.    |
| 2   | Vite scaffold, load files, render both tables.                               |
| 3   | Add row-shading logic & bar chart; polish CSS.                               |
| 4   | Write README + screenshots, set up GitHub Actions (run pytest → `npm test`). |

---

## 8 Future Enhancements (post-MVP)

* **Settlement suggestions** (“Ethan pay Zac \$42, Carl pay Betty \$18 …”).
* **Google Sheets live import** instead of CSV.
* **Mobile-first UI** with swipeable tabs.
* **Serverless API** (e.g. AWS Lambda) so balances auto-recompute on file upload.
* **Multi-trip support** – select different CSVs in a dropdown.

---

### One-sentence pitch for the README

> *Trip Balancer* is a tiny Python + React toolkit that turns your CSV expense dump into an interactive dashboard, showing who spent what and who owes whom—in seconds and with zero manual math.

Let me know if any assumption (especially multi-payer credit handling) should be tweaked before we proceed to actual code!

