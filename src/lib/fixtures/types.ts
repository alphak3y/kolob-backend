export type POStatus =
  | "draft"
  | "sent"
  | "partial"
  | "received"
  | "closed"
  | "overdue";

export type POPriority = "standard" | "urgent" | "rush";

export type POOrderType = "standard" | "consignment" | "drop-ship" | "stock-transfer";

export interface POTerms {
  payment: string; // e.g. "Net 30"
  freight: string; // e.g. "FOB Origin · prepaid"
  fxNote?: string;
  earlyPayDiscount?: string; // e.g. "2/10 Net 30"
  taxRate: number; // e.g. 0.0725
  taxInclusive: boolean;
}

export interface POTrackingEvent {
  at: string;
  label: string;
  city?: string;
}

export interface POTracking {
  carrier: string;
  service: string;
  trackingNumber: string;
  eta?: string;
  weightLbs?: number;
  cartons?: number;
  events: POTrackingEvent[];
}

export interface PODocument {
  id: string;
  kind: "po-pdf" | "vendor-invoice" | "packing-slip" | "freight" | "credit-memo" | "photo";
  name: string;
  size: string;
  uploadedAt: string;
  uploadedBy?: string;
}

export interface POComment {
  id: string;
  author: { name: string; initials: string };
  at: string;
  body: string;
  internal?: boolean;
}

export interface POLinkedRecord {
  id: string;
  kind: "backorder" | "transfer" | "sale" | "return";
  ref: string;
  detail: string;
  at: string;
}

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
  vendorSku?: string;
  productName: string;
  variant?: string;
  brand: string;
  expectedQty: number;
  receivedQty: number;
  unitCostCents: number;
  retailCents?: number;
  mapCents?: number; // minimum advertised price
  moq?: number; // minimum order quantity
  onHandAtOutlet?: number;
  imagePalette?: [string, string];
  tags?: string[];
  note?: string;
  backorder?: boolean;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  vendorId: string;
  locationId: string;
  status: POStatus;
  priority: POPriority;
  orderType?: POOrderType;
  vendorReference?: string; // vendor's internal ref / sales order #
  issuedAt: string;
  expectedAt: string;
  deliveredAt?: string;
  totalCents: number;
  freightCents?: number;
  discountCents?: number;
  lines: PurchaseOrderLine[];
  buyer: { name: string; initials: string };
  notes?: string;
  terms?: POTerms;
  tracking?: POTracking;
  documents?: PODocument[];
  comments?: POComment[];
  linked?: POLinkedRecord[];
  externalSource?: "lightspeed" | null;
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
  aliases?: string[]; // synonym search hints
  isService?: boolean; // labor / virtual SKU
  unit?: "each" | "pair" | "bottle" | "meter" | "pack" | "hour";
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

/* ── Workshop / service tickets ────────────────────────────── */

export type TicketStatus = "working" | "waiting" | "done";
export type TicketPriority = "asap" | "urgent" | "normal";
export type ServiceStatus =
  | "scheduled"
  | "in-progress"
  | "ready"
  | "done";

export interface Mechanic {
  id: string;
  name: string;
  initials: string;
  certifications?: string[];
  outletId?: string;
}

export interface WorkshopTicket {
  id: string;
  ticketNumber: string; // SVC-1042
  status: TicketStatus;
  priority: TicketPriority;
  issue: string;
  bike: { name: string; isShopFleet: boolean; serial?: string };
  customer: { name: string; phone?: string; initials: string };
  mechanicId: string | null; // null = unassigned
  outletId: string;
  createdAt: string;
  promisedAt?: string;
  laborEstimateCents?: number;
  partsCents?: number;
  notes?: string;
  partsNeeded?: { sku: string; name: string; qty: number }[];
  serviceStatus?: ServiceStatus; // mirrors customer-facing status
}

/* ── Shuttle ───────────────────────────────────────────────── */

export type TrailDifficulty = "green" | "blue" | "black" | "double-black";

export interface Trail {
  id: string;
  name: string;
  region: string; // e.g. "Hurricane, UT"
  difficulty: TrailDifficulty;
  distanceMi: number;
  elevationFt: number;
  shuttlePrice: number; // dollars per seat
  description: string;
  driveTimeMin: number; // from Springdale
}

export interface ShuttleRun {
  id: string;
  runNumber: string; // SHL-3014
  trailId: string;
  date: string; // ISO date
  pickupTime: string; // HH:MM
  driverId: string | null;
  seats: number;
  booked: number;
  vehicle: string; // e.g. "Sprinter Van #1"
  status: "scheduled" | "departed" | "completed" | "cancelled";
  notes?: string;
}

/* ── Team board ────────────────────────────────────────────── */

export type TeamPostCategory = "inventory" | "process" | "shop" | "idea" | "team";

export interface TeamPost {
  id: string;
  body: string;
  author: { name: string; initials: string };
  anonymous: boolean;
  category: TeamPostCategory;
  upvotes: number;
  hasUpvoted?: boolean;
  comments?: number;
  createdAt: string;
}
