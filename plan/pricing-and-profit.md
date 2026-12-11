# Pricing and profit

All numbers here are placeholders until quotes come in. The Profit dashboard reads `data/pricing.csv`, `data/operating_costs.csv` and `data/sales_log.csv`, so update those and the calculations follow.

## 1. Price build-up for each product
1. **Landed cost** = best wholesale quote + transport + packing.
2. **Shelf price** = landed cost x (1 + markup). Round up to the nearest Rs 50.
3. **Selling price** = shelf price less the usual discount (bargaining, festival offers).
4. **Gross margin** = (selling price - landed cost) / selling price.

## 2. Markup is not margin
| Markup on cost | Margin on price |
|---|---|
| 30% | 23% |
| 40% | 29% |
| 50% | 33% |
| 60% | 38% |
| 100% | 50% |

Desk research quoted 30-50% retail margins for showrooms with no basis given. A 45% markup with 5% discount leaves about 27% gross margin. Across the placeholder sheet (average markup 45%, average discount about 4%) the blended margin is about 28%.

## 3. Break-even
- Monthly fixed costs (current assumption): about Rs 1.09 lakh (`data/operating_costs.csv`).
- Break-even sales = fixed costs / gross margin. At 28% that is about **Rs 3.8 lakh of sales a month**, or about Rs 14,700 a day over 26 trading days.
- At an average bill of Rs 2,000 that is 7-8 bills a day.
- Owner's drawings, loan EMI and card fees are not in the fixed costs yet. Add them when known.

## 4. Levers, in order of impact
1. **Buying price:** Rs 100 saved on a Rs 1,800 saree adds nearly as much profit as a 5% price rise (about Rs 130 on a Rs 2,650 tag), and no customer has to agree to it. Compare 5+ quotes for every product.
2. **Discount discipline:** fixed prices with a printed tag reduce bargaining. Each 5% of discount on a 45% markup cuts margin by about 3.5 points.
3. **Mix:** dress material and home linen carry higher markups; pattu carries big rupees per bill but ties up cash.
4. **Stock turn:** stock that sits for 6 months earns nothing. Aim to sell opening stock in about 3-4 months (3-4 turns a year).
5. **Fixed costs:** rent is the biggest one to negotiate before signing.

## 5. Discount and markdown policy (draft)
- Tag every piece with a fixed price; allow staff a set discount (for example up to 5%) and the owner a little more.
- Festival offers on chosen lines only, not storewide.
- Pieces unsold after 90 days: move to a front table; after 180 days: mark down 15-20% or return/exchange with the supplier if agreed in advance.
- Never mark down below landed cost except for damaged pieces.

## 6. Track monthly (`data/sales_log.csv`)
One row per month per category: units, sales, cost of goods, discounts. The Profit dashboard plots actual sales against break-even once rows exist.

## 7. Key numbers to know by heart
- Gross margin % per category
- Break-even sales per day
- Average bill value and bills per day
- Stock on hand at cost, and how many weeks of sales it covers
