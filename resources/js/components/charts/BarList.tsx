import { cn } from '@/lib/utils';

export function ProgressBar({ value, label, className }: { value: number; label: string; className?: string }) {
    const clamped = Math.max(0, Math.min(100, value));
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(clamped)}
            className={cn('h-2.5 w-full overflow-hidden rounded-full bg-muted', className)}
        >
            <div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${clamped}%` }} />
        </div>
    );
}

/** Bar chart horizontal ringan tanpa library: label & nilai selalu tertulis, tidak bergantung warna. */
export function BarList({ rows }: { rows: Array<{ label: string; value: number; hint?: string }> }) {
    const max = Math.max(1, ...rows.map((r) => r.value));
    if (rows.length === 0) {
        return <p className="py-6 text-center text-sm text-muted-foreground">Belum ada data.</p>;
    }
    return (
        <ul className="space-y-3">
            {rows.map((row) => (
                <li key={row.label} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate font-medium text-foreground" title={row.label}>{row.label}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                            {row.value.toLocaleString('id-ID')}
                            {row.hint ? <span className="ml-1 text-xs">({row.hint})</span> : null}
                        </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(row.value / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
