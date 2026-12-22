# KrishiHaat — Client (Next.js)

Farm-to-home harvest pre-order platform. Verified farmer groups post an upcoming
harvest as a batch; city buyers pre-order in kilos and pay securely with
SSLCommerz. Admin manages crops, verifies operators and monitors analytics.

## Live URL

- Client: `https://krishihaat.vercel.app`
- Local dev: `http://localhost:3000`

## Purpose

Remove middlemen from fresh produce supply: the farmer knows demand and gets paid
before harvest, the buyer gets fresh, traceable produce after harvest.

## Public pages

| Page | Route |
| :--- | :---- |
| Home (hero, open harvests, how it works, crops in season, testimonials, CTA) | `/` |
| Harvest batches with search & filters | `/batches` |
| Batch details with pre-order calculator | `/batches/[id]` |
| AI harvest assistant | `/ai` |
| About & how it works | `/about` |
| Login / Register (buyer or operator) | `/login`, `/register` |
| Payment success / fail / cancel | `/payment/success`, `/payment/fail`, `/payment/cancel` |
| Not found | any unknown route |

## Role-based dashboards

- Buyer: `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`
- Operator: `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]`
- Admin: `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions`
- Profile (all logged-in roles): `/dashboard/profile`

Every dashboard route is protected. Logged-out visitors are sent to `/login`, and
a user opening another role's route is redirected to their own dashboard.

## Key features

- Sticky responsive navbar with active-route highlighting, role-aware account menu and a working mobile hamburger menu.
- Working dark/light theme toggle powered by `next-themes`, persisted in `localStorage` (`krishihaat-theme`). Dark is the default.
- shadcn/ui (base-nova style) primitives: Button, Badge, Input, Separator, Select, ThemeToggle.
- Motion-powered entrance and scroll-reveal animations on hero, batch cards and testimonials.
- Semantic design tokens for light and dark themes (warm paper + forest green + mango amber).
- Reusable batch card, section headings, footer with X (new logo), social and contact info.
- Secure checkout flow: pre-order is saved as unpaid, then the buyer is redirected to the SSLCommerz-hosted checkout (or the local demo gateway) and returned to order-aware success/fail/cancel pages. Unpaid orders can be resumed with **Pay now** from My orders.
- Aggregation-powered dashboards: KPI cards, monthly revenue charts, order/batch status and category breakdowns for buyers, operators and admins, plus payment history and transaction tables.
- AI features powered by Gemini on the Express server (key never exposed to the browser): the public **Harvest Assistant** (`/ai`) answers questions about live batches, crops, pre-orders, payments and delivery with conversation history, and the operator **Add Batch** page can draft a batch description or suggest a fair price per kg from live batch data. Both show loading states and friendly error/retry messages.

## Environment

Create `web/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For the deployed Vercel frontend, set `NEXT_PUBLIC_API_URL` to your deployed server URL
(e.g. `https://krishi-haat-server-five.vercel.app`). Next.js rewrites `/api/auth/*` and `/api/v1/*`
to that origin, so browser calls stay same-origin and BetterAuth session cookies work.
The backend must list this frontend URL in `WEB_ORIGIN` / `TRUSTED_ORIGINS`.

All frontend configuration keys are read from environment variables.

## Demo credentials

Accounts are created on the server by `api` (`npm run seed`) and are not hardcoded in the client.
The quick demo buttons on `/login` and `/register` use password `Abcd1234`:

| Role | Email |
| :--- | :---- |
| Admin | `admin@gmail.com` |
| Operator | `operator1@gmail.com` |
| Buyer | `buyer1@gmail.com` |

## npm packages used

`next`, `react`, `react-dom`, `next-themes`, `motion`, `lucide-react`,
`@base-ui/react`, `class-variance-authority`, `cn`, `shadcn`,
`sonner`, `date-fns`, `react-day-picker`,
`tw-animate-css`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`,
`eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`.

## Commands

```bash
npm install
npm run dev
npm run build
npm run typecheck
npm run lint
```
