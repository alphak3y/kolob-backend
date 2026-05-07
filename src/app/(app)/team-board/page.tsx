"use client";

import * as React from "react";
import {
  ArrowUp,
  Boxes,
  Lightbulb,
  MessageCircle,
  Plus,
  Settings2,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { teamPosts } from "@/lib/fixtures/data";
import type { TeamPost, TeamPostCategory } from "@/lib/fixtures/types";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";

const CATEGORY_META: Record<
  TeamPostCategory,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: "lavender" | "warning" | "success" | "neutral";
  }
> = {
  inventory: { label: "Inventory", icon: Boxes, tone: "lavender" },
  process: { label: "Process", icon: Settings2, tone: "neutral" },
  shop: { label: "Shop floor", icon: Wrench, tone: "warning" },
  idea: { label: "Idea", icon: Lightbulb, tone: "success" },
  team: { label: "Team", icon: Users, tone: "lavender" },
};

const CATEGORIES: ("all" | TeamPostCategory)[] = [
  "all",
  "inventory",
  "process",
  "shop",
  "idea",
  "team",
];

export default function TeamBoardPage() {
  const [filter, setFilter] = React.useState<"all" | TeamPostCategory>("all");
  const [composing, setComposing] = React.useState(false);

  const visible = React.useMemo(() => {
    const list = filter === "all" ? teamPosts : teamPosts.filter((p) => p.category === filter);
    return [...list].sort((a, b) => b.upvotes - a.upvotes);
  }, [filter]);

  const totalThisWeek = teamPosts.length;

  return (
    <>
      <Topbar
        title="Team Board"
        subtitle={`${teamPosts.length} active posts · ${totalThisWeek} this week`}
      />
      <main className="flex-1 px-8 py-8">
        <PageHeader
          eyebrow="Workspace"
          title="What the floor is thinking"
          description="Issues, ideas, questions — the things we'd lose otherwise. Anonymous if you want, upvote what's worth solving."
          actions={
            <Button variant="primary" size="sm" onClick={() => setComposing((c) => !c)}>
              <Plus className="size-3.5" /> New post
            </Button>
          }
        />

        {/* Composer (toggleable) */}
        {composing && <Composer onClose={() => setComposing(false)} />}

        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-1">
          {CATEGORIES.map((c) => {
            const active = filter === c;
            const label = c === "all" ? "All" : CATEGORY_META[c].label;
            const count = c === "all" ? teamPosts.length : teamPosts.filter((p) => p.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-lavender-300/40 bg-lavender-500/15 text-lavender-700"
                    : "border-[var(--color-border)] bg-[color:var(--color-card)] text-ink-500 hover:border-lavender-300/30 hover:text-ink-800"
                )}
              >
                {label}
                <span className="rounded-full bg-[color:var(--color-card-strong)] px-1.5 py-0.5 text-[10px] tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Posts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-3">
            {visible.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {visible.length === 0 && (
              <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] p-10 text-center text-sm text-ink-400">
                No posts in this category yet. Be the first.
              </div>
            )}
          </div>

          {/* Side rail: shop pulse */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>This week&apos;s pulse</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3 text-sm">
                <PulseRow icon={<Sparkles className="size-3.5" />} label="New posts" value={String(totalThisWeek)} />
                <PulseRow icon={<ArrowUp className="size-3.5" />} label="Total upvotes" value={String(teamPosts.reduce((s, p) => s + p.upvotes, 0))} />
                <PulseRow icon={<MessageCircle className="size-3.5" />} label="Comments" value={String(teamPosts.reduce((s, p) => s + (p.comments ?? 0), 0))} />
                <PulseRow icon={<Lightbulb className="size-3.5" />} label="Ideas adopted" value="3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>House rules</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2 text-sm text-ink-500">
                <div className="flex gap-2"><span className="text-lavender-500">·</span>Be honest, don&apos;t name names.</div>
                <div className="flex gap-2"><span className="text-lavender-500">·</span>Anonymous posts are real posts.</div>
                <div className="flex gap-2"><span className="text-lavender-500">·</span>Mara reviews top posts every Friday.</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}

function Composer({ onClose }: { onClose: () => void }) {
  const [body, setBody] = React.useState("");
  const [category, setCategory] = React.useState<TeamPostCategory>("idea");
  const [anonymous, setAnonymous] = React.useState(true);
  return (
    <Card className="mb-4">
      <CardContent className="p-5">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Issue, idea, or question…"
          rows={3}
          className="w-full resize-none rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-input-bg)] p-3 text-sm placeholder:text-ink-300 focus-visible:outline-none focus-visible:border-lavender-300 focus-visible:ring-2 focus-visible:ring-lavender-200/40"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(Object.keys(CATEGORY_META) as TeamPostCategory[]).map((c) => {
            const meta = CATEGORY_META[c];
            const Icon = meta.icon;
            const active = category === c;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "border-lavender-300/40 bg-lavender-500/15 text-lavender-700"
                    : "border-[var(--color-border)] text-ink-500 hover:text-ink-800"
                )}
              >
                <Icon className="size-3" /> {meta.label}
              </button>
            );
          })}
          <span className="ml-auto inline-flex items-center gap-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-ink-500">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="size-3.5 accent-lavender-500"
              />
              Post anonymously
            </label>
            <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button size="sm">Post</Button>
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function PostCard({ post }: { post: TeamPost }) {
  const meta = CATEGORY_META[post.category];
  const CategoryIcon = meta.icon;
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-4 p-4">
        {/* Upvote rail */}
        <div className="flex flex-col items-center gap-1 shrink-0">
          <button
            className={cn(
              "grid size-9 place-items-center rounded-[var(--radius-md)] border transition-colors",
              post.hasUpvoted
                ? "border-lavender-300/50 bg-lavender-500/15 text-lavender-600"
                : "border-[var(--color-border)] text-ink-400 hover:border-lavender-300/40 hover:text-lavender-600"
            )}
            aria-label="Upvote"
          >
            <ArrowUp className="size-4" />
          </button>
          <span
            className={cn(
              "text-xs font-medium tabular-nums",
              post.hasUpvoted ? "text-lavender-700" : "text-ink-500"
            )}
          >
            {post.upvotes}
          </span>
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2">
            <Badge variant={meta.tone}>
              <CategoryIcon className="size-2.5" /> {meta.label}
            </Badge>
            {post.anonymous && (
              <Badge variant="outline" className="text-[10px]">
                Anonymous
              </Badge>
            )}
          </div>
          <p className="text-sm text-ink-800 leading-snug text-balance">{post.body}</p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-ink-400">
            <div className="flex items-center gap-2">
              <Avatar className="size-5 bg-ink-100 text-ink-700">
                <AvatarFallback className="text-[9px]">
                  {post.anonymous ? "?" : post.author.initials}
                </AvatarFallback>
              </Avatar>
              <span>{post.anonymous ? "Anonymous" : post.author.name}</span>
              <span>·</span>
              <span>{formatRelative(post.createdAt)}</span>
            </div>
            {post.comments ? (
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="size-3" /> {post.comments}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}

function PulseRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="inline-flex items-center gap-2 text-ink-500">
        <span className="text-lavender-500">{icon}</span>
        {label}
      </span>
      <span className="font-medium tabular-nums text-ink-800">{value}</span>
    </div>
  );
}
