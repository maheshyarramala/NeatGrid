import React from "react";

export interface ChartSegment {
  label: string;
  value: number;
  color: string;
  formattedValue?: string;
}

interface DonutBreakdownCardProps {
  title: string;
  subtitle?: string;
  centerTop: string;
  centerBottom: string;
  segments: ChartSegment[];
}

export const DonutBreakdownCard: React.FC<DonutBreakdownCardProps> = ({
  title,
  subtitle,
  centerTop,
  centerBottom,
  segments,
}) => {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const renderedSegments = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const fraction = total > 0 ? s.value / total : 0;
      const strokeLength = fraction * circumference;
      const dashOffset = -cumulativeOffset;
      cumulativeOffset += strokeLength;
      return {
        ...s,
        pct: Math.round(fraction * 100),
        strokeLength,
        dashOffset,
      };
    });

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-4">
      <div>
        <h4 className="text-sm font-bold text-[#0F172A]">{title}</h4>
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={title}
          >
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="18"
            />
            {renderedSegments.map((seg) => (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${seg.strokeLength} ${circumference}`}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="font-mono-tabular text-sm font-bold text-[#0F172A]">
              {centerTop}
            </span>
            <span className="text-[10px] font-medium text-[#64748B] leading-tight">
              {centerBottom}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-2">
          {segments.map((seg) => {
            const pct =
              total > 0 ? Math.round((Math.max(0, seg.value) / total) * 100) : 0;
            return (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-2 min-w-0 text-[#0F172A]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium">{seg.label}</span>
                </span>
                <span className="font-mono-tabular text-[#475569] whitespace-nowrap">
                  <span className="font-semibold text-[#0F172A]">
                    {seg.formattedValue ?? seg.value}
                  </span>{" "}
                  <span className="text-[#64748B]">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface HorizontalBreakdownCardProps {
  title: string;
  subtitle?: string;
  items: ChartSegment[];
}

export const HorizontalBreakdownCard: React.FC<HorizontalBreakdownCardProps> = ({
  title,
  subtitle,
  items,
}) => {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((sum, i) => sum + Math.max(0, i.value), 0);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
      <div>
        <h4 className="text-sm font-bold text-[#0F172A]">{title}</h4>
        {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const widthPct = Math.round((Math.max(0, item.value) / maxVal) * 100);
          const sharePct =
            total > 0 ? Math.round((Math.max(0, item.value) / total) * 100) : 0;
          return (
            <div key={item.label} className="space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#0F172A] truncate">
                  {item.label}
                </span>
                <span className="font-mono-tabular text-[#475569] whitespace-nowrap">
                  <span className="font-semibold text-[#0F172A]">
                    {item.formattedValue ?? item.value}
                  </span>{" "}
                  <span className="text-[#64748B]">· {sharePct}%</span>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                <div
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: item.color,
                  }}
                  className="h-full rounded-full transition-all duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
