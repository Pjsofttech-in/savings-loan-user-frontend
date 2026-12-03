# PJSoftTech Savings & Loan Member Portal

A Vite and React user-facing site for the PJSoftTech Private Members Savings & Loan Group. Members can submit registration, share, and loan applications to the existing Spring Boot API and view their account records.

## Requirements

- Node.js 20.19+ or 22.12+
- The existing Spring Boot savings API

## Run locally

1. Start the existing backend on `http://localhost:8080`.
2. Copy `.env.example` to `.env.local` to use the configured savings API.
3. Install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

The configured API base is `https://wayabroad.in/savings-api`. Its `/api/payments/config` route responds successfully. For local development against a backend on `http://localhost:8080`, clear `VITE_API_BASE_URL` in `.env.local`; Vite then proxies `/api` requests to `VITE_API_PROXY_TARGET`.

## API integration

- Member registration: `POST /api/payments/complete` (multipart form data; creates a member and initial share record with payment pending).
- Member sign-in: `POST /api/auth/login`.
- Member profile: `GET /api/members/{id}`.
- Member shares: `GET /api/shares?memberId={id}`.
- Member loans: `GET /api/loans?memberId={id}` and `GET /api/loans/eligibility/{id}`.
- Share application: `POST /api/share-allocations`.
- Loan application: `POST /api/loans`.

Submissions report API errors to the member; they are not saved as local-only records when the API is unavailable.

## Backend security and deployment

The member frontend stores the short-lived bearer token in `sessionStorage` and sends it with profile, share, and loan requests. This improves the browser-side session handling, but actual access control is enforced by the Spring API: members can only access their own records, administrator APIs require an administrator role, and submitted payment statuses are not trusted.

Deploy the updated Spring backend before deploying this frontend. The backend requires a private `AUTH_SECRET` of at least 32 characters and exact allowed origins configured through `CORS_ALLOWED_ORIGINS`. The currently hosted API does not gain these protections until the updated backend is deployed; do not use the site with real member data before that deployment and verification.
