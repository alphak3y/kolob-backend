export type POStatus =
  | "draft"
  | "sent"
  | "partial"
  | "received"
  | "closed"
  | "overdue";

export type POPriority = "standard" | "urgent" | "rush";

export interface Vendor {
  id: string;
  name: string;
  shortCode: string;
  rep?: string;
  email?: string;
  leadTimeDays: number;
}

export interface Location {
  id: string;
  name: string;
  shortCode: string;
  city: string;
  state: string;
}

export interface PurchaseOrderLine {
  id: string;
  sku: string;
  productName: string;
  brand: string;
  expectedQty: number;
  receivedQty: number;
  unitCostCents: number;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  vendorId: string;
  locationId: string;
  status: POStatus;
  priority: POPriority;
  issuedAt: string;
  expectedAt: string;
  totalCents: number;
  lines: PurchaseOrderLine[];
  buyer: { name: string; initials: string };
  notes?: string;
}

export interface ReceivingTask {
  id: string;
  poNumber: string;
  vendor: string;
  arrived: string;
  bins: number;
  totalLines: number;
  receivedLines: number;
  status: "awaiting" | "in-progress" | "blocked" | "overshort";
  priority: POPriority;
}

export interface CatalogProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  variant?: string;
  onHand: number;
  reserved: number;
  reorderPoint: number;
  unitCostCents: number;
  retailCents: number;
  imagePalette: [string, string]; // gradient endpoints
  trend: number; // -1 to +1
  velocity: number; // sales / week
  vendorIds: string[];
  externalSource?: "lightspeed" | null;
}

export interface ActivityEvent {
  id: string;
  kind:
    | "po.received"
    | "po.created"
    | "stock.adjusted"
    | "vendor.linked"
    | "lightspeed.sync"
    | "alert.lowstock";
  message: string;
  at: string; // iso
  actor: { name: string; initials: string };
}
