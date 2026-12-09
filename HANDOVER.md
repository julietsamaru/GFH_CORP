# GFH Home Appliances handover

## Delivered structure

- `apps/staff-app` — unified React + TypeScript + Vite system, port 3000. The shared login routes staff to the back-office and customers to the mobile storefront.
- `src/integration` — the only shared runtime contract.
- `CREDENTIALS.md` — seeded credential tables kept out of the interfaces.
- `INTEGRATION.md` — catalog, order, stock and status bridge details.

## Commands

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build
```

## Customer journeys

- Browse responsive home and product grids.
- Filter by category, brand and specification; search from the global header.
- Review product detail, warranty, power/energy data and box contents.
- Add quantities to cart and check available stock.
- Register, sign in, request password reset and manage account state.
- Complete checkout with confirmed customer and delivery details.
- Open and print a receipt immediately after checkout or later from My Orders.
- Loading skeletons, skip navigation, visible focus, field labels and accessible control names are included.

## Figma/source quirks fixed

1. **Mixed scaffolding:** consolidated role-aware staff and customer experiences into one routed Vite application with a shared login.
2. **No router:** added React Router Data mode and `RouterProvider`; customer journeys are URL-addressable and the staff entry is router-backed.
3. **Leaky role routing:** removed customer imports and fallback customer derivation from the staff app; only allowlisted staff can enter.
4. **Demo-login leakage:** removed demo panels, quick-fill behavior, prefilled values, password hints, staff forgot-password UI and demo-login comments.
5. **Inconsistent login copy:** failed authentication now reads exactly `Incorrect email or password`.
6. **Wrong division remnants:** removed other-division scaffolding comments from the active shell and account/status modules.
7. **Currency drift:** customer and staff amounts use Philippine peso; supplier contract currency labels were normalised to PHP (₱).
8. **Date drift:** the shared staff formatter guarantees `DD Mon YYYY`; shop dates use `en-PH` two-digit days.
9. **Remote product images:** removed Unsplash URLs and URL prompts; both apps use local, dependency-free product visuals/fallbacks.
10. **Disconnected online orders:** checkout publishes through `src/integration`; staff Sales Orders refreshes the online order feed.
11. **Storage collisions:** app state uses separate `gfa-homeappliances-staff-` and `gfa-homeappliances-shop-` prefixes.
12. **TypeScript/scaffold issues:** package-local configs, strict TypeScript scripts and explicit bridge types replace single-app assumptions.

## Prototype limitations

This project intentionally has no backend. The bridge uses a small path-wide cookie so role-based views can exchange orders. Authentication, registration, password reset and checkout are simulated in browser storage and must not be treated as production security or transaction processing.
