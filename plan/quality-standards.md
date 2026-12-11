# Quality standards: buying, receiving and selling

Draft procedure for checking every piece before it is paid for and before it reaches the shelf. Defect names are explained in Knowledge topic 13. Log every inspection in `data/quality_log.csv`; the Quality dashboard shows reject rates by supplier.

## 1. Before ordering (sample stage)
- Ask for 2-3 samples of each product and keep one as the **reference sample** for that supplier and price.
- Run the colour and shrinkage tests (section 4) on one sample of each colour family.
- Agree in writing (WhatsApp message is fine): length, width, blouse piece yes/no, yarn count, dye type, defect allowance, and return or exchange terms for defective pieces.

## 2. Receiving checklist (every piece, or at least 1 in 5 for large lots)
- [ ] **Length and width** match the order. Measure with a tape; note it on the tag.
- [ ] **Blouse piece** present where promised, and colour-matched.
- [ ] **Weave:** no floats, broken ends, missing picks, holes, or thick/thin bars across the width.
- [ ] **Border:** straight, even width, no puckering; zari not broken, tarnished or loose.
- [ ] **Selvedge:** firm, straight, no cuts.
- [ ] **Colour:** even shade end to end; no patches, dye spots, or stains.
- [ ] **Finish:** no oil marks, starch patches or mildew smell.
- [ ] **Matches the reference sample** in feel, count and colour.
- [ ] **Authenticity:** genuine handloom (Knowledge topic 03); Handloom Mark or GI label where applicable; bill names the society or weaver.

## 3. Grading
| Grade | Meaning | Action |
|---|---|---|
| A | No visible defect | Shelf at full price |
| B | Minor defect not visible when worn (small thick place, tiny starting mark at the end) | Accept only at a lower price agreed with the supplier, or return |
| Reject | Hole, float or broken end in body or pallu, colour bleed, wrong length, stains | Return to supplier; do not sell as first quality |

Target: reject rate under 3% per supplier. Above 5% for two orders in a row, raise it with the supplier or move volume elsewhere.

## 4. Simple tests (shop level, not lab standards)
- **Rub (crocking):** rub a damp white cotton cloth 10 times over a dark area. Visible colour on the cloth = fail.
- **Bleed:** soak a cut sample or a hidden corner in lukewarm water with a little detergent for 30 minutes beside a white cloth. Colour in the water is common for the first wash; colour on the white cloth = fail.
- **Shrinkage:** mark a 50 cm square on a sample, wash and dry as a customer would, measure again. Shrinkage % = (50 - new side) / 50 x 100. Record it; tell customers the typical figure.
- **Sunlight:** leave half a small sample in sun for a week, cover the other half, compare fading.
- Lab tests (ISO 105-C06 wash, ISO 105-X12 rub) exist if a supplier dispute needs proof.

## 5. Storage and display
- Store folded in cotton covers on wooden or metal shelves; no plastic for long periods.
- Keep silks and zari away from direct sunlight and damp walls; air and refold every few weeks to avoid permanent crease lines.
- Neem leaves or naphthalene-free repellents in cupboards; check for silverfish monthly.
- Lighting: close to daylight so the customer sees the true colour.

## 6. Customer-facing promises
- A care card with every saree (Knowledge topic 04).
- Clear exchange policy for manufacturing defects found within a set number of days, with bill.
- Tell customers up front: handloom has small irregularities; first-wash bleeding is possible on dark colours.

## 7. Supplier scorecard (review every quarter)
Reject rate, on-time delivery, match to reference sample, price vs other quotes, and willingness to exchange. Keep it in the `notes` column of `data/suppliers.csv`.
