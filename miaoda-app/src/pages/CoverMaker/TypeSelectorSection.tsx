import { Check } from 'lucide-react';
import { MOCK_COVER_TYPES } from '@/data/covertypes';

interface TypeSelectorSectionProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function TypeSelectorSection({ selectedId, onSelect }: TypeSelectorSectionProps) {
  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
          2
        </span>
        选择封面类型
      </h2>

      <div className="grid grid-cols-1 gap-3">
        {MOCK_COVER_TYPES.map((t) => {
          const active = t.id === selectedId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`group flex items-center gap-3 rounded-lg border p-3 text-left transition-all hover-elevate ${
                active
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/25'
                  : 'border-border bg-background'
              }`}
            >
              {/* 按真实比例绘制的形状示意，替代原来的平台截图缩略图 */}
              <div className="flex w-16 shrink-0 items-center justify-center">
                <div
                  className="w-full rounded-md border border-border/60 bg-muted"
                  style={{ aspectRatio: t.ratio.replace(':', ' / ') }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-medium">{t.name}</span>
                  {active && <Check className="size-4 shrink-0 text-primary" />}
                </div>
                <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                  {t.width} × {t.height} px
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
