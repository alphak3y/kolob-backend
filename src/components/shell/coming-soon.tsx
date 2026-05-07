import * as React from "react";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Constellation } from "@/components/brand/constellation";

export function ComingSoon({
  title,
  description,
  bullets,
  phase = "Phase 2",
}: {
  title: string;
  description: string;
  bullets: string[];
  phase?: string;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="relative grid grid-cols-12 gap-6 bg-gradient-to-br from-lavender-50 via-transparent to-periwinkle-100 p-8">
        <div className="pointer-events-none absolute inset-0 text-lavender-300/40">
          <Constellation density={20} />
        </div>
        <div className="col-span-12 lg:col-span-7 relative">
          <Badge variant="lavender" className="mb-3">
            <Sparkles className="size-2.5" /> {phase} preview
          </Badge>
          <h2 className="font-display text-3xl tracking-tight text-ink-900 text-balance">
            {title}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-ink-500 text-balance">
            {description}
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-ink-700">
            {bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-lavender-500" />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-12 lg:col-span-5 relative">
          <CardContent className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[color:var(--color-card)] p-5 backdrop-blur">
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
              What you'll see here
            </div>
            <div className="mt-3 space-y-3">
              <SkelRow w={[34, 22]} />
              <SkelRow w={[26, 14]} />
              <SkelRow w={[40, 28]} />
              <SkelRow w={[20, 18]} />
              <SkelRow w={[32, 24]} />
              <SkelRow w={[28, 20]} />
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}

function SkelRow({ w }: { w: [number, number] }) {
  return (
    <div className="flex items-center gap-3">
      <div className="size-7 rounded-md bg-gradient-to-br from-lavender-100 to-periwinkle-200" />
      <div className="flex-1 space-y-1.5">
        <div className="h-2 rounded-full bg-lavender-200" style={{ width: `${w[0]}%` }} />
        <div className="h-2 rounded-full bg-lavender-200/60" style={{ width: `${w[1]}%` }} />
      </div>
    </div>
  );
}
