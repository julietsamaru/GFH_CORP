// GFH Corp unified design system — shared status enums (§7, §4.6)
// Home Appliances status enums and badge tones.
import type { StatusTone } from "./tokens";

export type SupplierStatus = "Active" | "Under Review" | "Inactive";
export const SUPPLIER_STATUSES: SupplierStatus[] = ["Active", "Under Review", "Inactive"];

export function supplierStatusTone(s: SupplierStatus): StatusTone {
  if (s === "Active") return "green";
  if (s === "Under Review") return "amber";
  return "neutral";
}

export type POStatus = "Draft" | "Sent" | "Confirmed" | "Received" | "Closed";
export const PO_STEPS: POStatus[] = ["Draft", "Sent", "Confirmed", "Received", "Closed"];

export function poStatusTone(s: POStatus): StatusTone {
  if (s === "Sent") return "amber"; // awaiting supplier
  if (s === "Received") return "green";
  return "neutral";
}

// Home Appliances sales order pipeline.
export type OrderStatus = "Pending" | "Confirmed" | "Fulfilled" | "Delivered" | "Paid" | "Cancelled";
export const ORDER_STEPS: OrderStatus[] = ["Pending", "Confirmed", "Fulfilled", "Delivered", "Paid"];

export function orderStatusTone(s: string): StatusTone {
  if (s === "Pending") return "amber";
  if (s === "Cancelled") return "red";
  if (s === "Paid") return "green";
  return "neutral";
}
