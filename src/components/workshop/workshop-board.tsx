"use client";

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CheckCircle2, Clock, Hammer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TicketCard } from "@/components/workshop/ticket-card";
import type { Mechanic, TicketStatus, WorkshopTicket } from "@/lib/fixtures/types";
import { cn } from "@/lib/cn";

const LANES: {
  key: TicketStatus;
  title: string;
  tone: "lavender" | "warning" | "success";
  Icon: React.ComponentType<{ className?: string }>;
  collapsedHint?: string;
}[] = [
  { key: "working", title: "Working on it", tone: "lavender", Icon: Hammer },
  { key: "waiting", title: "Up next", tone: "warning", Icon: Clock },
  { key: "done", title: "Done today", tone: "success", Icon: CheckCircle2, collapsedHint: "Ready for pickup or already gone" },
];

export function WorkshopBoard({
  initialTickets,
  mechanics,
}: {
  initialTickets: WorkshopTicket[];
  mechanics: Mechanic[];
}) {
  const [tickets, setTickets] = React.useState(initialTickets);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const mechanicById = React.useMemo(
    () => new Map(mechanics.map((m) => [m.id, m])),
    [mechanics]
  );
  const ticketsByStatus = React.useMemo(() => {
    const map: Record<TicketStatus, WorkshopTicket[]> = { working: [], waiting: [], done: [] };
    for (const t of tickets) map[t.status].push(t);
    return map;
  }, [tickets]);

  if (!mounted) {
    return <StaticLanes ticketsByStatus={ticketsByStatus} mechanicById={mechanicById} />;
  }

  return (
    <InteractiveBoard
      tickets={tickets}
      setTickets={setTickets}
      ticketsByStatus={ticketsByStatus}
      mechanicById={mechanicById}
    />
  );
}

/* ── Static (SSR + first paint) ─────────────────────────────── */

function StaticLanes({
  ticketsByStatus,
  mechanicById,
}: {
  ticketsByStatus: Record<TicketStatus, WorkshopTicket[]>;
  mechanicById: Map<string, Mechanic>;
}) {
  return (
    <>
      {/* Desktop / tablet — 3 lanes side-by-side */}
      <div className="hidden grid-cols-1 gap-6 md:grid lg:grid-cols-3">
        {LANES.map((lane) => (
          <LaneShell
            key={lane.key}
            title={lane.title}
            tone={lane.tone}
            count={ticketsByStatus[lane.key].length}
            icon={<lane.Icon className="size-4" />}
            collapsedHint={lane.collapsedHint}
          >
            {ticketsByStatus[lane.key].length === 0 ? (
              <EmptyLane label={emptyLabel(lane.key)} />
            ) : (
              ticketsByStatus[lane.key].map((t) => (
                <TicketCard
                  key={t.id}
                  ticket={t}
                  mechanic={t.mechanicId ? mechanicById.get(t.mechanicId) ?? null : null}
                  dimmed={lane.key === "done"}
                />
              ))
            )}
          </LaneShell>
        ))}
      </div>
      {/* Mobile — single lane stack with all tickets grouped */}
      <MobileLanes ticketsByStatus={ticketsByStatus} mechanicById={mechanicById} />
    </>
  );
}

function MobileLanes({
  ticketsByStatus,
  mechanicById,
  laneRefs,
}: {
  ticketsByStatus: Record<TicketStatus, WorkshopTicket[]>;
  mechanicById: Map<string, Mechanic>;
  laneRefs?: Partial<Record<TicketStatus, (el: HTMLElement | null) => void>>;
}) {
  const [active, setActive] = React.useState<TicketStatus>("working");
  return (
    <div className="md:hidden">
      <div className="mb-3 flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[color:var(--color-card)] p-1">
        {LANES.map((lane) => {
          const count = ticketsByStatus[lane.key].length;
          const isActive = active === lane.key;
          const Icon = lane.Icon;
          return (
            <button
              key={lane.key}
              onClick={() => setActive(lane.key)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-[11px] font-medium transition-colors",
                isActive
                  ? lane.tone === "lavender"
                    ? "bg-lavender-500/20 text-lavender-700"
                    : lane.tone === "warning"
                    ? "bg-warning-500/20 text-warning-700"
                    : "bg-success-500/20 text-success-700"
                  : "text-ink-500 hover:text-ink-800"
              )}
            >
              <Icon className="size-3" />
              <span className="truncate">{lane.title}</span>
              <span className="rounded-full bg-[color:var(--color-card-strong)] px-1.5 py-0.5 text-[10px] tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>
      {LANES.map((lane) => (
        <div
          key={lane.key}
          ref={laneRefs?.[lane.key]}
          className={cn("space-y-3", active !== lane.key && "hidden")}
        >
          {ticketsByStatus[lane.key].length === 0 ? (
            <EmptyLane label={emptyLabel(lane.key)} />
          ) : (
            ticketsByStatus[lane.key].map((t) => (
              <TicketCard
                key={t.id}
                ticket={t}
                mechanic={t.mechanicId ? mechanicById.get(t.mechanicId) ?? null : null}
                dimmed={lane.key === "done"}
              />
            ))
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Interactive (post-mount) ───────────────────────────────── */

function InteractiveBoard({
  tickets,
  setTickets,
  ticketsByStatus,
  mechanicById,
}: {
  tickets: WorkshopTicket[];
  setTickets: React.Dispatch<React.SetStateAction<WorkshopTicket[]>>;
  ticketsByStatus: Record<TicketStatus, WorkshopTicket[]>;
  mechanicById: Map<string, Mechanic>;
}) {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const id = String(active.id);
    const dropZone = String(over.id) as TicketStatus;
    setTickets((cur) =>
      cur.map((t) => (t.id === id && t.status !== dropZone ? { ...t, status: dropZone } : t))
    );
  };

  const activeTicket = activeId ? tickets.find((t) => t.id === activeId) : null;
  const activeMechanic = activeTicket?.mechanicId
    ? mechanicById.get(activeTicket.mechanicId) ?? null
    : null;

  return (
    <>
      <DndContext
        id="workshop-board"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        {/* Desktop / tablet — DnD lanes */}
        <div className="hidden grid-cols-1 gap-6 md:grid lg:grid-cols-3">
          {LANES.map((lane) => (
            <DroppableLane
              key={lane.key}
              id={lane.key}
              title={lane.title}
              tone={lane.tone}
              count={ticketsByStatus[lane.key].length}
              icon={<lane.Icon className="size-4" />}
              collapsedHint={lane.collapsedHint}
            >
              {ticketsByStatus[lane.key].length === 0 ? (
                <EmptyLane label={emptyLabel(lane.key)} />
              ) : (
                ticketsByStatus[lane.key].map((t) => (
                  <DraggableTicket
                    key={t.id}
                    ticket={t}
                    mechanic={t.mechanicId ? mechanicById.get(t.mechanicId) ?? null : null}
                    dimmed={lane.key === "done"}
                    hidden={activeId === t.id}
                  />
                ))
              )}
            </DroppableLane>
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}>
          {activeTicket ? (
            <div className="rotate-[-1.5deg] cursor-grabbing">
              <TicketCard ticket={activeTicket} mechanic={activeMechanic} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      {/* Mobile — tabbed lanes (no DnD) */}
      <MobileLanes ticketsByStatus={ticketsByStatus} mechanicById={mechanicById} />
    </>
  );
}

function DroppableLane(props: React.ComponentProps<typeof LaneShell> & { id: TicketStatus }) {
  const { setNodeRef, isOver } = useDroppable({ id: props.id });
  return <LaneShell {...props} setNodeRef={setNodeRef} isOver={isOver} />;
}

function DraggableTicket({
  ticket,
  mechanic,
  dimmed,
  hidden,
}: {
  ticket: WorkshopTicket;
  mechanic: Mechanic | null;
  dimmed?: boolean;
  hidden?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: ticket.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ opacity: hidden || isDragging ? 0 : undefined }}
      className="cursor-grab active:cursor-grabbing touch-none"
    >
      <TicketCard ticket={ticket} mechanic={mechanic} dimmed={dimmed} />
    </div>
  );
}

/* ── Lane chrome (shared shape) ─────────────────────────────── */

function LaneShell({
  title,
  count,
  tone,
  icon,
  collapsedHint,
  children,
  setNodeRef,
  isOver,
}: {
  title: string;
  count: number;
  tone: "lavender" | "warning" | "success";
  icon: React.ReactNode;
  collapsedHint?: string;
  children: React.ReactNode;
  setNodeRef?: (el: HTMLElement | null) => void;
  isOver?: boolean;
}) {
  const headTone = {
    lavender: "border-lavender-300/40",
    warning: "border-warning-500/40",
    success: "border-success-500/40",
  }[tone];
  const dotTone = {
    lavender: "bg-lavender-500",
    warning: "bg-warning-500",
    success: "bg-success-500",
  }[tone];
  const iconTone = {
    lavender: "text-lavender-600",
    warning: "text-warning-700",
    success: "text-success-700",
  }[tone];
  const overTone = {
    lavender: "ring-lavender-400/60 bg-lavender-500/[0.05]",
    warning: "ring-warning-500/60 bg-warning-500/[0.05]",
    success: "ring-success-500/60 bg-success-500/[0.05]",
  }[tone];
  return (
    <div className="flex flex-col">
      <div className={cn("mb-3 flex items-center justify-between border-b pb-2", headTone)}>
        <div className="flex items-center gap-2">
          <span className={cn("size-2 rounded-full", dotTone)} />
          <span className={cn("flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em]", iconTone)}>
            {icon}
            {title}
          </span>
          <Badge variant="outline" className="tabular-nums">{count}</Badge>
        </div>
      </div>
      {collapsedHint && (
        <div className="mb-2 text-[11px] text-ink-400">{collapsedHint}</div>
      )}
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-[120px] rounded-[var(--radius-lg)] p-1 transition-all duration-200 ease-[var(--ease-out-celestial)] space-y-3",
          isOver && cn("ring-2 ring-inset", overTone)
        )}
      >
        {children}
      </div>
    </div>
  );
}

function EmptyLane({ label }: { label: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] p-6 text-center text-xs text-ink-400">
      {label}
    </div>
  );
}

function emptyLabel(key: TicketStatus) {
  return key === "done"
    ? "Nothing finished yet"
    : key === "working"
    ? "Nothing on the bench"
    : "Empty queue";
}
