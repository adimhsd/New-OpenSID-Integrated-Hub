import { Head, usePage} from '@inertiajs/react';
import { HandHeart, UserRound, Users } from 'lucide-react';
import * as React from 'react';
import { BarList } from '@/components/charts/BarList';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';
import { formatDateId, percent, type AidProgramItem, type StatCategory, type SharedProps} from '@/types';

export default function Statistics({ categories, aidPrograms }: { categories: StatCategory[]; aidPrograms: AidProgramItem[] }) {
    const { village } = usePage<SharedProps>().props;
    const [active, setActive] = React.useState(categories[0]?.key ?? 'umur');
    const category = categories.find((c) => c.key === active) ?? categories[0];
    const gender = categories.find((c) => c.key === 'jenis_kelamin');
    const total = gender?.rows.reduce((s, r) => s + r.total, 0) ?? 0;
    const male = gender?.rows.reduce((s, r) => s + r.male, 0) ?? 0;
    const female = gender?.rows.reduce((s, r) => s + r.female, 0) ?? 0;

    const chartRows = category.rows
        .filter((r) => r.total > 0)
        .sort((a, b) => (category.key === 'umur' ? 0 : b.total - a.total))
        .map((r) => ({ label: r.label, value: r.total, hint: `${percent(r.total, total)}%` }));

    return (
        <PublicLayout>
            <Head title={`Statistik Demografi — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Data Real-time</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Statistik Demografi Desa</h1>
                    <p className="mt-2 text-muted-foreground">Dihitung langsung dari data penduduk aktif (status hidup) di Sistem Informasi Desa.</p>
                </div>
            </div>

            <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Total Penduduk', value: total, icon: Users },
                        { label: 'Laki-laki', value: male, icon: UserRound },
                        { label: 'Perempuan', value: female, icon: UserRound },
                    ].map((s) => (
                        <Card key={s.label}>
                            <CardContent className="flex items-center gap-4 p-5">
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                    <s.icon className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">{s.label}</p>
                                    <p className="font-heading text-2xl font-bold tabular-nums text-foreground">{s.value.toLocaleString('id-ID')}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <section className="space-y-4" aria-labelledby="stat-heading">
                    <h2 id="stat-heading" className="font-heading text-2xl font-bold text-foreground">Statistik Menurut Kategori</h2>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih kategori statistik">
                        {categories.map((c) => (
                            <button
                                key={c.key}
                                type="button"
                                aria-pressed={c.key === active}
                                onClick={() => setActive(c.key)}
                                className={cn(
                                    'min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    c.key === active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted',
                                )}
                            >
                                {c.title}
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-5">
                        <Card className="lg:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-lg">{category.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <BarList rows={chartRows} />
                            </CardContent>
                        </Card>
                        <Card className="lg:col-span-3">
                            <CardContent className="p-0">
                                <Table>
                                    <caption className="sr-only">Tabel statistik {category.title}</caption>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Kelompok</TableHead>
                                            <TableHead className="text-right">L</TableHead>
                                            <TableHead className="text-right">P</TableHead>
                                            <TableHead className="text-right">Jumlah</TableHead>
                                            <TableHead className="text-right">%</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {category.rows.map((r) => (
                                            <TableRow key={r.label}>
                                                <TableCell className="font-medium">{r.label}</TableCell>
                                                <TableCell className="text-right tabular-nums">{r.male}</TableCell>
                                                <TableCell className="text-right tabular-nums">{r.female}</TableCell>
                                                <TableCell className="text-right font-semibold tabular-nums">{r.total}</TableCell>
                                                <TableCell className="text-right tabular-nums text-muted-foreground">{percent(r.total, total)}</TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow className="bg-muted/50 font-semibold">
                                            <TableCell>Total</TableCell>
                                            <TableCell className="text-right tabular-nums">{category.rows.reduce((s, r) => s + r.male, 0)}</TableCell>
                                            <TableCell className="text-right tabular-nums">{category.rows.reduce((s, r) => s + r.female, 0)}</TableCell>
                                            <TableCell className="text-right tabular-nums">{category.rows.reduce((s, r) => s + r.total, 0)}</TableCell>
                                            <TableCell className="text-right tabular-nums">100</TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <section className="space-y-4" aria-labelledby="aid-heading">
                    <h2 id="aid-heading" className="font-heading text-2xl font-bold text-foreground">Program Bantuan Sosial</h2>
                    <p className="text-sm text-muted-foreground">Rekap jumlah penerima per program. Identitas penerima tidak dipublikasikan untuk melindungi data pribadi warga.</p>
                    {aidPrograms.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Belum ada program bantuan aktif.</p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {aidPrograms.map((p) => (
                                <Card key={p.id}>
                                    <CardContent className="space-y-3 p-5">
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                                                <HandHeart className="h-5 w-5" aria-hidden="true" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="font-heading font-bold text-foreground">{p.name}</h3>
                                                <p className="text-xs text-muted-foreground">{p.source}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <Badge variant="secondary">Sasaran: {p.target_label}</Badge>
                                            <span className="font-heading text-xl font-bold tabular-nums text-foreground">
                                                {p.recipients_count ?? 0} <span className="text-sm font-normal text-muted-foreground">penerima</span>
                                            </span>
                                        </div>
                                        {p.start_date && (
                                            <p className="text-xs text-muted-foreground">
                                                Periode {formatDateId(p.start_date)}{p.end_date ? ` – ${formatDateId(p.end_date)}` : ''}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </PublicLayout>
    );
}
