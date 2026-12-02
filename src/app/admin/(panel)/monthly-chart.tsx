import { Minus, TrendingDown, TrendingUp } from "lucide-react";

const monthName = (m: string, style: "short" | "long" = "short") =>
  new Date(`${m}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: style, year: style === "long" ? "numeric" : undefined, timeZone: "UTC" });

function Change({ current, previous }: { current: number; previous: number }) {
  const diff = current - previous;
  const pct = previous ? Math.round((diff / previous) * 100) : null;
  const Icon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;
  const word = diff > 0 ? "Up" : diff < 0 ? "Down" : "No change";
  return (
    <span
      className={
        diff > 0
          ? "inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
          : diff < 0
            ? "inline-flex items-center gap-1 text-sm font-semibold text-red-700 dark:text-red-300"
            : "inline-flex items-center gap-1 text-sm font-semibold text-muted"
      }
    >
      <Icon className="size-4" aria-hidden />
      {word}
      {diff !== 0 && ` ${Math.abs(diff)}${pct !== null ? ` (${Math.abs(pct)}%)` : ""}`}
    </span>
  );
}

/** Requests per month: one series, so no legend; each bar has a hover/focus tooltip, and the numbers are also in a table. */
export function MonthlyChart({ data, title, noun }: { data: { month: string; count: number }[]; title: string; noun: string }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  // A rounded axis top so gridlines land on whole numbers.
  const step = max <= 4 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : max <= 50 ? 10 : Math.ceil(max / 5 / 10) * 10;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);

  const n = data.length;
  const thisMonth = data[n - 1];
  const lastMonth = data[n - 2];
  const before = data[n - 3];
  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-muted">
            Last 12 months · {total} in total
          </p>
        </div>
        <dl className="flex flex-wrap gap-6 text-sm">
          {lastMonth && before && (
            <div>
              <dt className="text-muted">{monthName(lastMonth.month, "long")}</dt>
              <dd className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-semibold tabular-nums">{lastMonth.count}</span>
                <Change current={lastMonth.count} previous={before.count} />
              </dd>
              <dd className="text-xs text-muted">vs {monthName(before.month, "long")}</dd>
            </div>
          )}
          {thisMonth && (
            <div>
              <dt className="text-muted">{monthName(thisMonth.month, "long")} so far</dt>
              <dd className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-semibold tabular-nums">{thisMonth.count}</span>
                {lastMonth && <Change current={thisMonth.count} previous={lastMonth.count} />}
              </dd>
              <dd className="text-xs text-muted">vs all of {monthName(lastMonth?.month ?? thisMonth.month, "long")}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-8 grid grid-cols-[auto_1fr] gap-x-3" aria-hidden>
        {/* y axis */}
        <div className="relative h-48 w-6 text-right text-[11px] text-muted tabular-nums">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0" style={{ bottom: `${(t / top) * 100}%`, transform: "translateY(50%)" }}>
              {t}
            </span>
          ))}
        </div>
        <div className="relative h-48">
          {ticks.map((t) => (
            <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-fg/30" : "border-line/70"}`} style={{ bottom: `${(t / top) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {data.map((d, i) => (
              <div key={d.month} className="group relative flex h-full flex-1 items-end justify-center">
                <div
                  className={`w-full max-w-10 rounded-t-[4px] transition-opacity group-hover:opacity-80 ${i === n - 1 ? "bg-gold-400/60" : "bg-gold-500"}`}
                  style={{ height: d.count ? `${(d.count / top) * 100}%` : 0, minHeight: d.count ? 2 : 0 }}
                />
                <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden -translate-y-1 rounded-lg bg-navy-950 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg group-hover:block">
                  <span className="font-semibold">{monthName(d.month, "long")}</span>: {d.count} {noun}
                  {d.count === 1 ? "" : "s"}
                  {i === n - 1 ? " (so far)" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
        <span />
        <div className="mt-2 flex gap-[2px] text-center text-[11px] text-muted">
          {data.map((d, i) => (
            <span key={d.month} className={`flex-1 ${i % 2 === 1 && i !== n - 1 ? "max-sm:invisible" : ""}`}>
              {monthName(d.month)}
            </span>
          ))}
        </div>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-muted hover:text-fg">Show as a table</summary>
        <table className="mt-3 w-full max-w-sm text-left">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1 font-semibold">Month</th>
              <th className="py-1 text-right font-semibold">{noun[0].toUpperCase() + noun.slice(1)}s</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((d) => (
              <tr key={d.month}>
                <td className="py-1">{monthName(d.month, "long")}</td>
                <td className="py-1 text-right tabular-nums">{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
