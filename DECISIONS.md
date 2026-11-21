# Decisions

## invoiceId optional on Reservation (Day 2)

- **Chose:** Keep `invoiceId` optional for now, because the payments service doesn't exist yet. Once it's built, add a `status` field to the reservation: save it as `pending` first, then fill in `invoiceId` and mark it `confirmed` when the payment succeeds.
- **Why:** Compared with charging first, the user can't be charged when saving their reservation fails afterwards. A pending reservation without a payment can be retried or expired automatically. A payment without a reservation needs a manual refund.
- **Trade-off:** Needs an extra `status` field, and unpaid `pending` reservations need a cleanup job (for example, expire after a timeout). `invoiceId` becomes conditionally required: it must exist once the status is `confirmed`.
