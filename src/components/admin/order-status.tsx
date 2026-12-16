import { Badge } from "./page-header";
import type { OrderStatus } from "@/lib/types";

const tone = {
  pending: "neutral",
  paid: "warn",
  shipped: "info",
  delivered: "good",
  failed: "bad",
  cancelled: "bad",
} as const;

const label: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid – to ship",
  shipped: "Shipped",
  delivered: "Delivered",
  failed: "Payment failed",
  cancelled: "Cancelled",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tone[status]}>{label[status]}</Badge>;
}

export const orderStatusLabel = label;
