# O2C Test Scenarios

## Happy Path Test

| Step | Action | Expected Result |
|------|--------|----------------|
| 1 | Save master data with default values | Customer CUST001 + Material MAT001 created |
| 2 | Create inquiry for 10 EA | Inquiry INxxxxxxxx created |
| 3 | Create quotation | Quotation QTxxxxxxxx created with INR 5,50,000 |
| 4 | Create sales order, qty=10 | SO 10xxxxxxxx created, checks pass |
| 5 | Create delivery | Delivery 80xxxxxxxx created |
| 6 | Post goods issue | Stock reduced 500→490; COGS posted |
| 7 | Post invoice | Invoice 90xxxxxxxx; AR debited INR 6,49,000 |
| 8 | Post payment | Payment 15xxxxxxxx; AR balance = 0 |

## Skip Optional Steps Test

| Step | Action | Expected Result |
|------|--------|----------------|
| 1 | Save master data | Master data saved |
| 2 | Click "Skip" on Inquiry | Step marked done, move to Quotation |
| 3 | Click "Skip" on Quotation | Step marked done, move to Sales Order |
| 4–8 | Complete remaining steps | Full cycle completes without inquiry/quotation |

## Custom Values Test

| Field | Test Value | Expected Behavior |
|-------|-----------|-------------------|
| Customer ID | CUST999 | All documents use CUST999 |
| Qty | 25 | Net value updates to INR 13,75,000 |
| Unit Price | 75000 | All calculations recalculate |

## Validation Checks

- [ ] Progress bar reaches 100% after step 7
- [ ] Document trail shows all created documents
- [ ] FI entries shown at steps 5, 6, 7
- [ ] Summary screen shows correct totals
- [ ] "Start new cycle" resets all state
