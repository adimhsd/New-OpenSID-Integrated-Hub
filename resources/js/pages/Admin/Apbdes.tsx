import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatRupiah, percent, type BudgetItemType, type BudgetSummary, type BudgetType } from '@/types';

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
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<BudgetItemType | null>(null);
    const empty = { year, type: 'pendapatan' as BudgetType, code: '', name: '', budget: '', realization: '' };
    const form = useForm(empty);
    const yearOptions = Array.from(new Set([...years, year, new Date().getFullYear(), new Date().getFullYear() + 1])).sort((a, b) => b - a);

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData(empty);
        setOpen(true);
    };

    const openEdit = (item: BudgetItemType) => {
        setEditing(item);
        form.clearErrors();
        form.setData({ year: item.year, type: item.type, code: item.code ?? '', name: item.name, budget: String(item.budget), realization: String(item.realization) });
        setOpen(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { onSuccess: () => setOpen(false), preserveScroll: true };
        if (editing) form.put(`/admin/apbdes/${editing.id}`, options);
        else form.post('/admin/apbdes', options);
    };

    return (
        <DashboardLayout title="Transparansi APBDes">
            <Head title="Kelola APBDes" />
            <div className="flex flex-wrap items-end justify-between gap-3">
                <Field className="w-40">
                    <FieldLabel htmlFor="year_filter">Tahun Anggaran</FieldLabel>
                    <Select id="year_filter" value={year} onChange={(e) => router.get('/admin/apbdes', { tahun: e.target.value }, { preserveState: false })}>
                        {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
                    </Select>
                </Field>
                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <a href={`/apbdes?tahun=${year}`} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" aria-hidden="true" />Lihat Publik</a>
                    </Button>
                    <Button type="button" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Tambah Pos</Button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { label: 'Pendapatan', pair: summary.totals.pendapatan },
                    { label: 'Belanja', pair: summary.totals.belanja },
                    { label: 'Surplus / Defisit', pair: summary.surplus },
                    { label: 'SILPA', pair: summary.silpa },
                ].map((s) => (
                    <Card key={s.label}>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">{s.label}</p>
                            <p className="font-heading text-lg font-bold tabular-nums">{formatRupiah(s.pair.budget)}</p>
                            <p className="text-xs text-muted-foreground">Realisasi {formatRupiah(s.pair.realization)}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Jenis</TableHead>
                                <TableHead>Kode</TableHead>
                                <TableHead>Uraian</TableHead>
                                <TableHead className="text-right">Anggaran</TableHead>
                                <TableHead className="text-right">Realisasi</TableHead>
                                <TableHead className="text-right">%</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Belum ada pos anggaran untuk tahun {year}.</TableCell></TableRow>
                            ) : (
                                items.map((it) => (
                                    <TableRow key={it.id}>
                                        <TableCell className="text-xs">{types[it.type]}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{it.code || '-'}</TableCell>
                                        <TableCell className="font-medium">{it.name}</TableCell>
                                        <TableCell className="text-right tabular-nums">{formatRupiah(it.budget)}</TableCell>
                                        <TableCell className="text-right tabular-nums">{formatRupiah(it.realization)}</TableCell>
                                        <TableCell className="text-right tabular-nums">{percent(it.realization, it.budget)}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit ${it.name}`} onClick={() => openEdit(it)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus ${it.name}`} className="text-destructive" onClick={() => window.confirm(`Hapus pos "${it.name}"?`) && router.delete(`/admin/apbdes/${it.id}`, { preserveScroll: true })}>
                                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent title={editing ? 'Edit Pos Anggaran' : 'Tambah Pos Anggaran'}>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="b_year" required>Tahun</FieldLabel>
                                <Input id="b_year" type="number" value={form.data.year} onChange={(e) => form.setData('year', Number(e.target.value))} />
                                <FieldError message={form.errors.year} />
                            </Field>
                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="b_type" required>Jenis</FieldLabel>
                                <Select id="b_type" value={form.data.type} onChange={(e) => form.setData('type', e.target.value as BudgetType)}>
                                    {(Object.keys(types) as BudgetType[]).map((t) => <option key={t} value={t}>{types[t]}</option>)}
                                </Select>
                                <FieldError message={form.errors.type} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="b_code">Kode Rekening</FieldLabel>
                                <Input id="b_code" value={form.data.code} placeholder="4.2" onChange={(e) => form.setData('code', e.target.value)} />
                                <FieldError message={form.errors.code} />
                            </Field>
                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="b_name" required>Uraian</FieldLabel>
                                <Input id="b_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                <FieldError message={form.errors.name} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="b_budget" required>Anggaran (Rp)</FieldLabel>
                                <Input id="b_budget" type="number" inputMode="numeric" min={0} value={form.data.budget} onChange={(e) => form.setData('budget', e.target.value)} />
                                <FieldError message={form.errors.budget} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="b_real" required>Realisasi (Rp)</FieldLabel>
                                <Input id="b_real" type="number" inputMode="numeric" min={0} value={form.data.realization} onChange={(e) => form.setData('realization', e.target.value)} />
                                <FieldError message={form.errors.realization} />
                            </Field>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
