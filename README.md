This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Environment Variables

Create `.env.local` for local development:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-key
```

Legacy Supabase key names are also supported:

```bash
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

For Vercel deployments, add the same variable names in the project dashboard under
**Settings -> Environment Variables** for the environments you deploy to. At minimum,
Production needs:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY`

Redeploy after adding or changing these variables. The app logs the missing variable
names in Vercel function logs if Supabase auth cannot be initialized.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Venezuelan dispatch pilot

Run `npm run dev -- --webpack` and choose **Abrir demo de despacho** on the login screen. The development preview reads five synthetic shipments without a database. The addresses, distances, fuel prices, ETAs and driver details illustrate workflows. They are unsuitable for quotations or billing. A production build disables demo access.

In **Dispatcher**, select a shipment and enter USD per litre, tolls and additional expenses. The estimate converts US gallons to litres using 3.785411784 L/gal. It retains recorded fuel spend until the unit price changes. The total covers fuel and entered expenses. Cost per kilometre uses the recorded trip distance. Changing shipments resets the estimate. Tracking marks the first stop A and the final stop B. The blue arrows connect adjacent stops with recorded coordinates. These straight segments show sequence and direction only. The truck marks the last recorded position. Missing coordinates leave a gap. Dispatcher tracking includes a driver preview. The viewer dashboard hides operational costs and edit controls.

The layout takes cues from [Fleetio dashboards](https://help.fleetio.com/en_US/dashboard-overview), [Samsara role menus](https://kb.samsara.com/hc/en-us/articles/48621492984589-Dashboard-Menus) and [Onfleet delivery tasks](https://support.onfleet.com/hc/en-us/articles/360023910131-Create-a-Task). The dashboard prioritizes shipment status, the sidebar follows workspace permissions and route details group stops and arrival times.

### Service comparison and priorities

| Public service evidence | Fleet-cav implication |
| --- | --- |
| [ZOOM national services](https://zoom.red/envios-nacionales-empresas/) distinguishes same-city and distance pricing, package weight bands and collection at destination. | Compare weight, distance and operating cost together. Keep customer tariffs and collection balances separate from vehicle expenses. |
| [Aerocav Logistics](https://aerocavlogistics.com/es/services/) describes consolidated freight, local pickup and delivery, storage and ground transport. | A single route can include several handoffs. Track stops now and add timestamped custody events, proof of delivery and failed delivery reasons next. |
| [Ridery corporate parcel policy](https://empresas.ridery.app/parcel-guide) restricts certain cargo. | Add a configurable package acceptance checklist by vehicle and service before dispatch. Validate the rules with operators. |

These are gaps in the reviewed application. Public service descriptions do not establish which internal systems operators use or how common any gap is across Venezuela.

Before replacing an existing SAP workflow, pilot one depot. Import stable trip IDs and reconcile a sample of dispatches, receipts and totals against the original records. The next data model should store actual expenses separately from estimates, with currency, dated exchange rate when converting VES and USD, receipt, trip ID and approval history. Compare cost per km and cost per successful stop across urban and interstate trips. Require reconciliation and a rollback plan before switching systems.

### Local checks

Use Node 24 or newer. Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, then `node --test tests/*.test.mjs`. The login integration test runs the local production build on loopback port 3159 with synthetic Supabase responses. It needs no hosted credentials.
