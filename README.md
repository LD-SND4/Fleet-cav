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

In **Dispatcher**, select a shipment and enter USD per litre, tolls and additional expenses. The estimate converts US gallons to litres using 3.785411784 L/gal. It retains recorded fuel spend until the unit price changes. The total covers fuel and entered expenses. Cost per kilometre uses the recorded trip distance. Changing shipments resets the estimate. Tracking marks the first stop A and the final stop B. Blue arrows follow the planned road geometry. The truck marks the last recorded position. While routing is pending or unavailable, dashed guides connect consecutive known stops. Gaps in coordinates break the guide. Never use dashed lines for navigation. Dispatcher tracking includes a driver preview. The viewer dashboard hides operational costs and edit controls.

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

### Road routing

The five synthetic trips use cached full-resolution driving polylines in `lib/demo-roads.json`, generated with [OSRM](https://project-osrm.org/docs/v26.6.1/http.html) from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) data under the ODbL. Each key is an ordered list of longitude,latitude pairs. When `OSRM_BASE_URL` is unset, operational shipments can reuse a cached route only if all ordered coordinates match exactly. The map labels cached routes separately. Unknown routes fall back to dashed guides. Map tiles still require network access.

For operational routes, set server-only `OSRM_BASE_URL` to a trusted OSRM instance with Venezuela coverage. The authenticated road endpoint looks up the shipment and sends its ordered stop coordinates to that server. It never defaults to a public router. Verify the routing profile for the vehicle class before operational use. The map is a planned route, with no traffic, truck restriction guarantee or turn-by-turn guidance. The displayed distance and expenses come from shipment records.

### Solicitudes

Open the dispatcher Requests dashboard for vehicle availability, cargo, maintenance decisions, driver duty and employment information, and load reports. The demo uses synthetic contacts and historical trips. Approval simulations reset on reload.

For a hosted environment, review `supabase/dispatcher_requests.sql` against the fleet schema and test it in staging. Supply a server-only Supabase secret. Populate the vehicle register, driver details keyed to existing drivers, and pending maintenance requests from verified records. Keep driver data restricted to authorized staff. The dashboard reads those records and permits dispatcher decisions on pending requests only. A decision records reviewer, timestamp and optional note. Completing a repair and changing vehicle availability remain separate operations.

- [Fleetio repair approvals](https://help.fleetio.com/en_US/repair-order-approval-process) informed the separate pending queue and decision history. [Fleetio work orders](https://help.fleetio.com/en_US/work-order-overview) informed the distinction between approval and completed service.
- [Samsara driver status and vehicle information](https://kb.samsara.com/hc/en-us/articles/49283744096653-Samsara-Assistant-in-the-Driver-App) informed the duty filters. The Venezuelan contracting categories reflect this pilot.
- [Fleetio report exports](https://help.fleetio.com/analytics-reports/print-export-and-share-reports-5) informed filter-preserving exports. Pick a Caracas calendar day, Monday–Sunday week or month, then select creation, departure or delivery. Each event count uses its own timestamp, so counts overlap. Missing dates are excluded. The PDF and XLSX exports use the selected rows and recorded trip fuel spend. They exclude temporary calculator edits and maintenance estimates. Large fleets should move aggregation and exports to server jobs as volume grows.
