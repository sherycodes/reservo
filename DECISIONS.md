# Decisions

## invoiceId optional on Reservation (Day 2)

- **Chose:** Keep `invoiceId` optional for now, because the payments service doesn't exist yet. Once it's built, add a `status` field to the reservation: save it as `pending` first, then fill in `invoiceId` and mark it `confirmed` when the payment succeeds.
- **Why:** Compared with charging first, the user can't be charged when saving their reservation fails afterwards. A pending reservation without a payment can be retried or expired automatically. A payment without a reservation needs a manual refund.
- **Trade-off:** Needs an extra `status` field, and unpaid `pending` reservations need a cleanup job (for example, expire after a timeout). `invoiceId` becomes conditionally required: it must exist once the status is `confirmed`.

## Consistent error responses with a global exception filter (Day 4)

- **Chose:** One global `AllExceptionsFilter` in `libs/common` (`@Catch()`, registered with `APP_FILTER`). Every error returns `{ statusCode, message, path, timestamp }`, and `message` is always a `string[]`. HttpExceptions keep their status and message. Anything else becomes a 500 with a generic message, and the real error is logged with its stack.
- **Why:** Before, a validation 400 had `message` as an array, a 404 had it as a string, and unexpected errors got Nest's default shape. Now the client handles every error with one code path. 500s hide internals (DB host, collection names, stack traces) from the client, but we can still debug them from the logs. `APP_FILTER` lets Nest inject the logger, which also makes the filter easy to unit test with a fake logger.
- **Trade-off:** A single message arrives as a one-item array. Every error goes through this one filter, so a bug in it breaks every error response. It's HTTP-only (`switchToHttp`), so services that talk over TCP or a message broker will need their own handling later.

## One database per service (Day 7)

- **Chose:** Each service gets its own database on the same MongoDB container: `auth` owns the `auth` database (`users`), and `reservations` owns the `reservations` database.
- **Why:** A service should own its data. Auth can change the `users` schema without breaking reservations, and no service can read another's collections directly. Services get data from each other by asking (reservations asks auth over TCP who a JWT belongs to), and a reservation stores only the `userId` as a reference. Separate database names cost one line per service, so we get the boundary almost for free.
- **Trade-off:** No joins or foreign keys across services: showing a reservation with the user's email means asking auth or copying the email. No transactions across services, so multi-service operations need patterns like save-first with a `pending` status. Reservations depends on auth being up to authenticate requests. One shared MongoDB container is still a single point of failure; full isolation (one MongoDB server per service) is the production version, but overkill for local development.

## Login security: httpOnly JWT cookie and rate limiting (Day 7)

- **Chose:** The JWT is sent as an `httpOnly`, `SameSite=Strict` cookie (`secure` in production) and never returned in the response body. Login is rate-limited to 5 attempts per 15 minutes per IP, and sign-up to 5 per hour per IP, with `@nestjs/throttler`. The throttler runs before the local strategy. Unknown email and wrong password return the same 401 "Invalid credentials".
- **Why:** An `httpOnly` cookie can't be read by JavaScript, so an XSS bug can't steal the token (it could from `localStorage`). Cookies are sent automatically, which opens the door to CSRF; `SameSite=Strict` closes most of it. Rate limiting makes password guessing slow (about 20 guesses per hour per IP instead of thousands) and makes mass sign-up spam expensive. Running the throttler first means blocked attempts never reach the database or bcrypt.
- **Trade-off:** Limits are per IP, so users behind one IP (offices, mobile networks) share a limit, and someone on the same IP can lock out a real user. Counters are in memory: they reset on restart and aren't shared between instances (needs Redis to scale). Login and sign-up still reveal whether an email exists (409 on sign-up, response time on login); accepted for now, since fixing it needs an email-based sign-up flow and a dummy-hash comparison.
