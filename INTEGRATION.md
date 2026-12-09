# Home Appliances integration bridge

`src/integration/index.ts` is the shared contract between the staff and customer modes of the unified application.

## Contracts

- `catalog`: customer-visible products, prices, specifications, warranty and stock.
- `publishOnlineOrder(order)`: writes a new online order to the bridge.
- `readOnlineOrders()`: allows the staff Sales & Customers module to read online orders.
- `updateOnlineOrderStatus(orderNumber, status)`: updates fulfilment status.
- `availableStock(productId)`: catalog stock less quantities reserved by online orders.

## No-backend transport

The bridge uses a `SameSite=Lax`, path-wide browser cookie so both role-based modes can exchange a small demonstration order feed without a server. Production should replace these functions with authenticated API calls and database transactions.

Application-private state remains isolated:

- Staff: `gfa-homeappliances-staff-*`
- Shop: `gfa-homeappliances-shop-*`

Neither app imports files from the other app.
