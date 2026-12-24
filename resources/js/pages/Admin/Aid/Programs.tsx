import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDateId, type AidProgramItem, type AidTargetType } from '@/types';

export default function Programs({
    programs,
    targetTypes,
    sources,
}: {
    programs: AidProgramItem[];
    targetTypes: Record<AidTargetType, string>;
    sources: string[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<AidProgramItem | null>(null);
    const empty = { name: '', target_type: 'penduduk' as AidTargetType, source: sources[0] ?? '', description: '', start_date: '', end_date: '', is_active: true };
    const form = useForm(empty);

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData(empty);
        setOpen(true);
    };

    const openEdit = (p: AidProgramItem) => {
        setEditing(p);
        form.clearErrors();
        form.setData({
            name: p.name, target_type: p.target_type, source: p.source, description: p.description ?? '',
            start_date: p.start_date ?? '', end_date: p.end_date ?? '', is_active: p.is_active ?? true,
        });
        setOpen(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { onSuccess: () => setOpen(false), preserveScroll: true };
        if (editing) form.put(`/admin/bantuan/${editing.id}`, options);
        else form.post('/admin/bantuan', options);
    };

    return (
        <DashboardLayout title="Program Bantuan Sosial">
            <Head title="Program Bantuan" />
            <div className="flex justify-end">
                <Button type="button" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Tambah Program</Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Program</TableHead>
                                <TableHead>Sasaran</TableHead>
                                <TableHead>Periode</TableHead>
                                <TableHead className="text-right">Penerima</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {programs.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Belum ada program bantuan.</TableCell></TableRow>
                            ) : (
                                programs.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <Link href={`/admin/bantuan/${p.id}`} className="font-medium text-primary hover:underline">{p.name}</Link>
                                            <p className="text-xs text-muted-foreground">{p.source}</p>
                                        </TableCell>
                                        <TableCell className="text-xs">{p.target_label}</TableCell>
                                        <TableCell className="text-xs">{p.start_date ? `${formatDateId(p.start_date)}${p.end_date ? ` – ${formatDateId(p.end_date)}` : ''}` : '-'}</TableCell>
                                        <TableCell className="text-right font-semibold tabular-nums">{p.recipients_count ?? 0}</TableCell>
                                        <TableCell><Badge variant={p.is_active ? 'success' : 'secondary'}>{p.is_active ? 'Aktif' : 'Nonaktif'}</Badge></TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button asChild size="sm" variant="ghost" aria-label={`Penerima ${p.name}`}>
                                                    <Link href={`/admin/bantuan/${p.id}`}><Users className="h-4 w-4" aria-hidden="true" /></Link>
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => openEdit(p)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus ${p.name}`} className="text-destructive" onClick={() => window.confirm(`Hapus program "${p.name}" beserta seluruh daftar penerimanya?`) && router.delete(`/admin/bantuan/${p.id}`)}>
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
                <DialogContent title={editing ? 'Edit Program Bantuan' : 'Tambah Program Bantuan'}>
                    <form onSubmit={submit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="a_name" required>Nama Program</FieldLabel>
                            <Input id="a_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            <FieldError message={form.errors.name} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="a_target" required>Sasaran</FieldLabel>
                                <Select id="a_target" value={form.data.target_type} onChange={(e) => form.setData('target_type', e.target.value as AidTargetType)}>
                                    {(Object.keys(targetTypes) as AidTargetType[]).map((t) => <option key={t} value={t}>{targetTypes[t]}</option>)}
                                </Select>
                                <FieldError message={form.errors.target_type} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="a_source" required>Asal Dana</FieldLabel>
                                <Select id="a_source" value={form.data.source} onChange={(e) => form.setData('source', e.target.value)}>
                                    {sources.map((s) => <option key={s} value={s}>{s}</option>)}
                                </Select>
                                <FieldError message={form.errors.source} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="a_start">Mulai</FieldLabel>
                                <Input id="a_start" type="date" value={form.data.start_date} onChange={(e) => form.setData('start_date', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="a_end">Selesai</FieldLabel>
                                <Input id="a_end" type="date" value={form.data.end_date} onChange={(e) => form.setData('end_date', e.target.value)} />
                                <FieldError message={form.errors.end_date} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="a_desc">Keterangan</FieldLabel>
                            <Textarea id="a_desc" rows={3} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Program aktif (tampil di statistik publik)
                        </label>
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
