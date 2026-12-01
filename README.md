# Reservo

Reservo is a small booking app I built to learn microservices with NestJS. You sign up, pick your dates, pay with a card (Stripe test mode) and get a confirmation email.

I followed Michael Guay's NestJS microservices course for the base, but I did some parts my own way. For example, I used RabbitMQ only for notifications, I run Kubernetes locally instead of GCP, I added GitHub Actions, and I added a Next.js frontend. I wrote down the reasons for the bigger choices in [DECISIONS.md](DECISIONS.md).

## Screenshots

| Log in                                | Sign up                                 |
| ------------------------------------- | --------------------------------------- |
| ![Log in](docs/screenshots/login.png) | ![Sign up](docs/screenshots/signup.png) |

| My reservations                                       | New reservation                                          |
| ----------------------------------------------------- | -------------------------------------------------------- |
| ![My reservations](docs/screenshots/reservations.png) | ![New reservation](docs/screenshots/new-reservation.png) |

## How it works

There are four NestJS services and one Next.js app.

- **auth** - sign up, log in, log out. The JWT is saved in an httpOnly cookie. Other services ask auth over TCP to check the token.
- **reservations** - create and list reservations. It saves the reservation as `pending`, asks payments to charge the card and then marks it `success` or `failed`.
- **payments** - charges the card with Stripe. After a successful payment it puts an email message in RabbitMQ.
- **notifications** - reads from the RabbitMQ queue and sends the email with Gmail (nodemailer + OAuth2). The message is acked only after the email is sent, so if sending fails it goes back to the queue.
- **frontend** - Next.js app with login, sign up, my reservations and the booking page with the Stripe card field.

```
browser ──► Ingress (localhost)
              ├── /api/auth, /api/users ──► auth
              ├── /api/reservations ──────► reservations
              └── everything else ────────► frontend

reservations ──TCP──► auth          (who is this user?)
reservations ──TCP──► payments      (charge the card)
payments ──RabbitMQ──► notifications ──► Gmail
```

Auth and reservations each have their own database on MongoDB Atlas. In Docker Compose they use a local MongoDB container instead.

## Tech stack

- NestJS 12 (ESM), pnpm workspace, rspack build, Vitest, oxlint
- MongoDB with Mongoose
- TCP for request-response between services, RabbitMQ for notifications
- Stripe for payments, nodemailer with Gmail for emails
- Next.js 16, Tailwind, shadcn/ui, axios
- Docker, Docker Compose, Kubernetes (Docker Desktop), Helm, ingress-nginx
- GitHub Actions to lint, test, build and push images to Docker Hub

## Project structure

```
apps/
  auth/            auth service (+ users)
  reservations/    reservations service
  payments/        payments service
  notifications/   notifications service
libs/common/       shared code (database, auth guard, logger, types, constants)
frontend/          Next.js app
k8s/reservo/       Helm chart
docs/screenshots/  images for this readme
```

Shared packages are in the root `package.json`. Each app has its own `package.json` with only the packages that app needs (for example `stripe` is only in payments).

## Running with Docker Compose

This is the easiest way to run the backend while developing. It runs all four services in watch mode with a local MongoDB and RabbitMQ.

1. Install Node 22 and pnpm, then run `pnpm install`.
2. Create a `.env` file in every app folder (see the list below).
3. Start everything:

```bash
docker compose up -d --build
```

Reservations is on `http://localhost:3000` and auth is on `http://localhost:3001`. The RabbitMQ dashboard is on `http://localhost:15672` (guest / guest).

The frontend is made for the Kubernetes setup (it calls the API on `/api` through the Ingress), so for the full app with frontend use the Kubernetes steps below.

### Environment variables

**apps/auth/.env**

```
MONGO_URI=mongodb://localhost:27018/auth
JWT_SECRET=           # at least 32 characters
JWT_EXPIRATION=3600
HTTP_PORT=3001
TCP_PORT=3002
```

**apps/reservations/.env**

```
MONGO_URI=mongodb://localhost:27018/reservations
HTTP_PORT=3000
AUTH_HOST=auth
AUTH_PORT=3002
PAYMENTS_HOST=payments
PAYMENTS_PORT=3004
PRICE_PER_NIGHT=10000  # in cents
```

**apps/payments/.env**

```
HTTP_PORT=3003
TCP_PORT=3004
STRIPE_SECRET_KEY=sk_test_...
RABBITMQ_URI=amqp://rabbitmq:5672
```

**apps/notifications/.env**

```
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REFRESH_TOKEN=
SMTP_USER=             # the Gmail address that sends the emails
RABBITMQ_URI=amqp://rabbitmq:5672
```

For the Google values I made an OAuth client in Google Cloud and got the refresh token from the OAuth Playground. While the app is in testing mode you have to add your Gmail as a test user, and the refresh token expires after 7 days.

**frontend/.env.local** (copy from `frontend/.env.example`)

```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_PRICE_PER_NIGHT_CENTS=10000
```

## Running on Kubernetes

I run it on the Kubernetes that comes with Docker Desktop. I wanted to deploy to GCP like in the course but the free trial needed a prepayment, so I kept it local.

**1. Install ingress-nginx** (only once)

```bash
helm upgrade --install ingress-nginx ingress-nginx --repo https://kubernetes.github.io/ingress-nginx --namespace ingress-nginx --create-namespace
```

**2. Create the secrets** (they are not in the chart so they don't end up in git)

```bash
kubectl create secret generic mongodb --from-literal=authUri="mongodb+srv://.../auth" --from-literal=reservationsUri="mongodb+srv://.../reservations"
kubectl create secret generic jwt --from-literal=secret="..."
kubectl create secret generic stripe --from-literal=apiKey="sk_test_..."
kubectl create secret generic google --from-literal=clientId="..." --from-literal=clientSecret="..." --from-literal=refreshToken="..." --from-literal=smtpUser="..."
```

**3. Deploy with Helm**

GitHub Actions pushes the images to Docker Hub tagged with the commit SHA, so I deploy the commit I have checked out:

```bash
cd k8s
helm upgrade --install reservo ./reservo --set image.tag=$(git rev-parse HEAD)
```

**4. Open the app**

Go to `http://localhost`. The Ingress sends `/api/...` to the services (and removes the `/api` part) and everything else to the frontend.

| What               | URL                                                      |
| ------------------ | -------------------------------------------------------- |
| App                | http://localhost                                         |
| API                | http://localhost/api/... (for example `/api/auth/login`) |
| RabbitMQ dashboard | http://localhost:31672                                   |

Some useful commands:

```bash
kubectl get pods
kubectl logs -f deploy/reservations
kubectl rollout restart deploy/notifications
helm rollback reservo
```

## Trying a booking

Use Stripe test cards:

- `4242 4242 4242 4242` - payment succeeds, reservation is `Confirmed` and you get an email
- `4000 0000 0000 0002` - card is declined, reservation is saved as `Payment failed`

Any future date and any CVC work.

## API

All routes need the `Authentication` cookie except sign up and log in. On Kubernetes add `/api` in front.

| Method | Route               | What it does                                                             |
| ------ | ------------------- | ------------------------------------------------------------------------ |
| POST   | `/users`            | sign up                                                                  |
| GET    | `/users/me`         | current user                                                             |
| POST   | `/auth/login`       | log in (sets the cookie)                                                 |
| POST   | `/auth/logout`      | log out (clears the cookie)                                              |
| POST   | `/reservations`     | create a reservation and pay (`startDate`, `endDate`, `paymentMethodId`) |
| GET    | `/reservations`     | my reservations (`?page=1&limit=10`)                                     |
| GET    | `/reservations/:id` | one reservation                                                          |
| PATCH  | `/reservations/:id` | change dates                                                             |
| DELETE | `/reservations/:id` | delete a reservation                                                     |

A user can only see and change their own reservations. Someone else's reservation returns 404.

If you test with Postman over plain http, the cookie is `Secure` in production so Postman won't send it by itself. Copy it from the login response and add a `Cookie: Authentication=...` header.

## Tests and CI

```bash
pnpm test       # unit tests
pnpm lint       # oxlint
```

On every push and pull request GitHub Actions runs lint, tests and the build for all apps and the frontend. On a push to `main` it also builds the five Docker images and pushes them to Docker Hub. It needs these settings in the repo:

- secret `DOCKERHUB_TOKEN`
- variables `DOCKERHUB_USERNAME` and `STRIPE_PUBLISHABLE_KEY`

## Things I would add next

- A dead-letter queue for emails that fail too many times (right now they are dropped)
- Stripe webhooks, so a payment that needs 3D Secure can finish later instead of failing
- Refunds when a reservation is deleted
- Persistent storage for RabbitMQ in Kubernetes
- More tests, mostly e2e tests for the booking flow
