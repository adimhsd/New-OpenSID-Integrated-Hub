import { Head, Link, usePage} from '@inertiajs/react';
import { ProgressBar } from '@/components/charts/BarList';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';
import { formatRupiah, percent, type BudgetItemType, type BudgetPair, type BudgetSummary, type BudgetType, type SharedProps} from '@/types';

function SummaryCard({ title, pair, signed = false }: { title: string; pair: BudgetPair; signed?: boolean }) {
    return (
        <Card>
            <CardContent className="space-y-2 p-5">
                <p className="text-sm text-muted-foreground">{title}</p>
                <p className={cn('font-heading text-xl font-bold tabular-nums', signed && pair.budget < 0 ? 'text-red-700' : 'text-foreground')}>
                    {formatRupiah(pair.budget)}
                </p>
                <p className="text-xs text-muted-foreground">
                    Realisasi <span className="font-semibold tabular-nums text-foreground">{formatRupiah(pair.realization)}</span>
                    {!signed && ` (${percent(pair.realization, pair.budget)}%)`}
                </p>
                {!signed && <ProgressBar value={percent(pair.realization, pair.budget)} label={`Realisasi ${title}`} />}
            </CardContent>
        </Card>
    );
}

export default function Apbdes({
    years,
    year,
    items,
    summary,
    types,
}: {
    years: number[];
    year: number;
    items: BudgetItemType[];
    summary: BudgetSummary;
    types: Record<BudgetType, string>;
}) {
    const { village } = usePage<SharedProps>().props;
    return (
        <PublicLayout>
            <Head title={`Transparansi APBDes ${year} — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Keterbukaan Informasi</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Transparansi APBDes {year}</h1>
                    <p className="mt-2 text-muted-foreground">Anggaran Pendapatan dan Belanja Desa beserta realisasinya.</p>
                    {years.length > 1 && (
                        <nav aria-label="Pilih tahun anggaran" className="mt-5 flex flex-wrap gap-2">
                            {years.map((y) => (
                                <Link
                                    key={y}
                                    href={`/apbdes?tahun=${y}`}
                                    aria-current={y === year ? 'page' : undefined}
                                    className={cn(
                                        'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium',
                                        y === year ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                                    )}
                                >
                                    {y}
                                </Link>
                            ))}
                        </nav>
                    )}
                </div>
            </div>

            <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
                {items.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Data APBDes tahun ini belum dipublikasikan.</p>
                ) : (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <SummaryCard title="Pendapatan" pair={summary.totals.pendapatan} />
                            <SummaryCard title="Belanja" pair={summary.totals.belanja} />
                            <SummaryCard title={summary.surplus.budget < 0 ? 'Defisit' : 'Surplus'} pair={summary.surplus} signed />
                            <SummaryCard title="Pembiayaan Netto" pair={summary.netto} signed />
                        </div>

                        {(Object.keys(types) as BudgetType[]).map((type) => {
                            const rows = items.filter((i) => i.type === type);
                            if (rows.length === 0) return null;
                            const total = summary.totals[type];
                            return (
                                <Card key={type}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">{types[type]}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-20">Kode</TableHead>
                                                    <TableHead>Uraian</TableHead>
                                                    <TableHead className="text-right">Anggaran</TableHead>
                                                    <TableHead className="text-right">Realisasi</TableHead>
                                                    <TableHead className="w-40">Capaian</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {rows.map((r) => (
                                                    <TableRow key={r.id}>
                                                        <TableCell className="text-xs text-muted-foreground">{r.code || '-'}</TableCell>
                                                        <TableCell className="font-medium">{r.name}</TableCell>
                                                        <TableCell className="text-right tabular-nums">{formatRupiah(r.budget)}</TableCell>
                                                        <TableCell className="text-right tabular-nums">{formatRupiah(r.realization)}</TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <ProgressBar value={percent(r.realization, r.budget)} label={`Capaian ${r.name}`} />
                                                                <span className="w-12 text-right text-xs tabular-nums">{percent(r.realization, r.budget)}%</span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                                <TableRow className="bg-muted/50 font-semibold">
                                                    <TableCell />
                                                    <TableCell>Jumlah {types[type]}</TableCell>
                                                    <TableCell className="text-right tabular-nums">{formatRupiah(total.budget)}</TableCell>
                                                    <TableCell className="text-right tabular-nums">{formatRupiah(total.realization)}</TableCell>
                                                    <TableCell className="text-xs tabular-nums">{percent(total.realization, total.budget)}%</TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>
                            );
                        })}

                        <Card>
                            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
                                <p className="font-medium text-foreground">Sisa Lebih Pembiayaan Anggaran (SILPA)</p>
                                <p className="text-sm text-muted-foreground">
                                    Anggaran <span className="font-semibold tabular-nums text-foreground">{formatRupiah(summary.silpa.budget)}</span> · Realisasi{' '}
                                    <span className="font-semibold tabular-nums text-foreground">{formatRupiah(summary.silpa.realization)}</span>
                                </p>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </PublicLayout>
    );
}
