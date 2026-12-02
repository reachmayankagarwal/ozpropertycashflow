# ozpropertycashflow

Australian investment property cash flow and valuation calculator. A static web app: no build step, no backend, nothing leaves the browser.

## Features
- 15 year projection: value, equity, loan (interest-only then P&I), indexed rent and costs, Div 40 and Div 43 depreciation, borrowing costs, tax credit, after-tax cash flow
- Address and state selector: stamp duty and land tax rates for NSW, VIC, QLD, SA, WA, TAS, ACT and NT (investor, individual owner)
- New build versus established property rules (negative gearing and CGT changes from 1 July 2027)
- Construction period for new builds: land-only interest first, then interest rising as the bank releases progress payments, with no rent or deductions until handover
- Draw schedule: typical progress payments, or enter your own stages (month and % of the build) from your builder contract
- "Cash to carry to handover": cash required plus the interest and costs you pay before the property can be rented
- Exit analysis: CGT (50% discount or indexation with 30% minimum), net proceeds, IRR
- Sensitivity tables

## Run
Open `index.html` in a browser, or run `npm start`.

## Test
`npm test` checks duty, land tax, state detection, construction period and year 1 figures.

## Files
- `index.html`: UI
- `model.js`: calculation model (also used by tests)

## Caveats
Estimates only, not tax or financial advice. Rates are for 2026-27 where available. Verify Victorian duty and land tax and Tasmanian land tax against the revenue office, and confirm everything with your accountant. Foreign buyer surcharges, trust and company land tax and concessions are not modelled.
