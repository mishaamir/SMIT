# FitZone – Online Fitness Membership System

A fitness membership and personal-training booking demo built with **Node.js, Express, Stripe Sandbox, and Swagger UI**.

## Features

- Personal Training Session: **$15 one-time payment**
- Premium Gym Membership: **$25 monthly subscription**
- Stripe Checkout for payment and subscription flows
- Backend payment/session status verification
- Stripe webhook endpoint with signature verification
- Swagger UI API documentation and testing

## Setup

1. Open this project folder in VS Code.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create a local `.env` file by copying `.env.example`.
4. Add your Stripe **test-mode** secret key and local webhook secret to `.env`:

   ```env
   STRIPE_SECRET_KEY=sk_test_your_test_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_signing_secret
   PORT=3000
   ```

   Never upload `.env` or share secret keys.

5. In Terminal 1, sign in to Stripe CLI and forward webhook events:

   ```bash
   stripe login
   stripe listen --forward-to http://127.0.0.1:3000/webhook
   ```

6. Copy the `whsec_...` value printed by Stripe CLI into `STRIPE_WEBHOOK_SECRET` in `.env`.
7. In Terminal 2, start the server:

   ```bash
   npm start
   ```

8. Open:
   - Website: http://127.0.0.1:3000
   - Swagger UI: http://127.0.0.1:3000/api-docs

## Test Payments

Use Stripe test mode only. For the test cards below, use any future expiry date and any 3-digit CVC.

| Test | Card number |
|---|---|
| Successful payment | `4242 4242 4242 4242` |
| Declined payment | `4000 0000 0000 0002` |

To test cancellation, open Stripe Checkout and return using the cancel/back option.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/checkout` | Create a Checkout Session |
| GET | `/api/session/:id` | Retrieve payment and subscription status |
| POST | `/webhook` | Receive Stripe webhook events |

## Screenshots

The following screenshots were supplied for this project and are included as assignment evidence.

### 1. Frontend

**Homepage**

![FitZone homepage](./screenshots/01-homepage.jpg)

**Membership and personal training cards**

![Membership and session cards](./screenshots/02-membership-and-session-cards.jpg)

### 2. Stripe Checkout and Payment Results

**Stripe Checkout page**

![Stripe Checkout page](./screenshots/03-stripe-checkout-page.jpg)

**Successful payment status**

![Successful payment status](./screenshots/04-successful-payment-status.jpg)

**Declined payment**

![Declined payment](./screenshots/05-declined-payment.jpg)

**Cancelled Checkout**

![Cancelled Checkout](./screenshots/06-cancelled-checkout.jpg)

### 3. Swagger API Documentation and Testing

**Documented API endpoints**

![Swagger API documentation](./screenshots/07-swagger-api-documentation.jpg)

**Checkout endpoint test**

![Swagger checkout test](./screenshots/08-swagger-checkout-test.jpg)

**Session/payment status endpoint test**

![Swagger session status test](./screenshots/09-swagger-session-status-test.jpg)

> **Evidence still to add:** The supplied screenshots do not include Stripe CLI webhook event output or Stripe Dashboard subscription details. Add those screenshots after capturing the actual test results; no placeholder or fabricated screenshots are used.

## Security Notes

- Keep `.env` private and ensure it remains excluded by `.gitignore`.
- Use Stripe test-mode keys and test card numbers for this assignment.
- Do not publish real customer details or live payment credentials.
