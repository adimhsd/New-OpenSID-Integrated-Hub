import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDateId, type AgendaItem, type Paginated } from '@/types';

const toInputDateTime = (iso: string | null) => {
    if (!iso) return '';
    return iso.slice(0, 16);
};

export default function Agendas({ agendas }: { agendas: Paginated<AgendaItem> }) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<AgendaItem | null>(null);

    const form = useForm({
        title: '',
        description: '',
        location: '',
        organizer: '',
        start_at: '',
        end_at: '',
        is_published: true,
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ title: '', description: '', location: '', organizer: '', start_at: '', end_at: '', is_published: true });
        setOpen(true);
    };

    const openEdit = (item: AgendaItem) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            title: item.title,
            description: item.description ?? '',
            location: item.location ?? '',
            organizer: item.organizer ?? '',
            start_at: toInputDateTime(item.start_at),
            end_at: toInputDateTime(item.end_at),
            is_published: item.is_published,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setOpen(false);
        if (editing) {
            form.put(`/admin/agenda/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/agenda', { onSuccess });
        }
    };

    return (
        <DashboardLayout title="Agenda Kegiatan Desa">
            <Head title="Kelola Agenda" />
            <div className="flex justify-end">
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Agenda
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Kegiatan</TableHead>
                                <TableHead>Waktu Mulai</TableHead>
                                <TableHead>Lokasi</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {agendas.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada agenda.</TableCell>
                                </TableRow>
                            ) : (
                                agendas.data.map((ag) => (
                                    <TableRow key={ag.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{ag.title}</p>
                                            {ag.organizer && <p className="text-xs text-muted-foreground">{ag.organizer}</p>}
                                        </TableCell>
                                        <TableCell className="text-xs">{formatDateId(ag.start_at, true)}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{ag.location || '-'}</TableCell>
                                        <TableCell>
                                            <Badge variant={ag.is_published ? 'success' : 'secondary'}>
                                                {ag.is_published ? 'Publik' : 'Draft'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit agenda ${ag.title}`} onClick={() => openEdit(ag)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus agenda ${ag.title}`} className="text-destructive" onClick={() => window.confirm(`Hapus agenda "${ag.title}"?`) && router.delete(`/admin/agenda/${ag.id}`)}>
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
                <DialogContent title={editing ? 'Edit Agenda' : 'Tambah Agenda'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="ag_title" required>Judul Agenda</FieldLabel>
                            <Input id="ag_title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                            <FieldError message={form.errors.title} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="ag_start" required>Mulai</FieldLabel>
                                <Input id="ag_start" type="datetime-local" value={form.data.start_at} onChange={(e) => form.setData('start_at', e.target.value)} />
                                <FieldError message={form.errors.start_at} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="ag_end">Selesai (Opsional)</FieldLabel>
                                <Input id="ag_end" type="datetime-local" value={form.data.end_at} onChange={(e) => form.setData('end_at', e.target.value)} />
                                <FieldError message={form.errors.end_at} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="ag_loc">Lokasi</FieldLabel>
                                <Input id="ag_loc" value={form.data.location} onChange={(e) => form.setData('location', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="ag_org">Penyelenggara</FieldLabel>
                                <Input id="ag_org" value={form.data.organizer} onChange={(e) => form.setData('organizer', e.target.value)} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="ag_desc">Deskripsi</FieldLabel>
                            <Textarea id="ag_desc" rows={3} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Tampilkan ke publik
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
