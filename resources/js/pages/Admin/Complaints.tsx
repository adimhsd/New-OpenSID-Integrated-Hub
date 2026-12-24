import { Head, router, useForm } from '@inertiajs/react';
import { Eye, MessageCircle, Search, Trash2 } from 'lucide-react';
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
import type { AdminComplaintItem, Paginated, RoleOption } from '@/types';

const toWaUrl = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    return `https://wa.me/${normalized}`;
};

export default function Complaints({
    complaints,
    statuses,
    filters,
}: {
    complaints: Paginated<AdminComplaintItem>;
    statuses: RoleOption[];
    filters: { status: string; search: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [selected, setSelected] = React.useState<AdminComplaintItem | null>(null);

    const form = useForm({
        status: 'waiting',
        admin_response: '',
        is_public: false,
    });

    const applyFilter = (nextSearch: string, nextStatus: string) => {
        router.get(
            '/admin/pengaduan',
            { search: nextSearch || undefined, status: nextStatus || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openDetail = (item: AdminComplaintItem) => {
        setSelected(item);
        form.clearErrors();
        form.setData({
            status: item.status,
            admin_response: item.admin_response ?? '',
            is_public: item.is_public,
        });
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.put(`/admin/pengaduan/${selected.id}`, { onSuccess: () => setSelected(null) });
    };

    return (
        <DashboardLayout title="Pengaduan Warga">
            <Head title="Kelola Pengaduan Warga" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    applyFilter(search, filters.status);
                }}
                className="flex flex-wrap items-center gap-2"
            >
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input aria-label="Cari kode tiket, judul, atau pelapor" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode tiket, judul, pelapor..." className="pl-9" />
                </div>
                <Select aria-label="Filter status pengaduan" value={filters.status} onChange={(e) => applyFilter(search, e.target.value)} className="w-auto min-w-[180px]">
                    <option value="">Semua Status</option>
                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
                <Button type="submit" variant="outline">Filter</Button>
            </form>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tiket &amp; Judul</TableHead>
                                <TableHead>Pelapor (Privat Admin)</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Publik</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {complaints.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                        Belum ada pengaduan warga.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                complaints.data.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell>
                                            <p className="font-mono text-xs font-semibold text-primary">{c.ticket_code}</p>
                                            <p className="font-medium text-foreground">{c.subject}</p>
                                            <p className="text-xs text-muted-foreground">{c.category}</p>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            <p className="font-medium text-foreground">
                                                {c.reporter_name} {c.is_anonymous && <Badge variant="secondary" className="ml-1">Anonim Publik</Badge>}
                                            </p>
                                            <p className="text-muted-foreground">HP: {c.reporter_phone}</p>
                                            {c.reporter_nik && <p className="text-muted-foreground">NIK: {c.reporter_nik}</p>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={c.status === 'resolved' ? 'success' : c.status === 'rejected' ? 'destructive' : c.status === 'processing' ? 'default' : 'warning'}>
                                                {c.status_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={c.is_public ? 'success' : 'secondary'}>
                                                {c.is_public ? 'Ya' : 'Tidak'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="outline" onClick={() => openDetail(c)}>
                                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Tindak Lanjut
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus pengaduan ${c.ticket_code}`} className="text-destructive" onClick={() => window.confirm(`Hapus pengaduan ${c.ticket_code}?`) && router.delete(`/admin/pengaduan/${c.id}`)}>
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

            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent
                    title={selected ? `Tindak Lanjut ${selected.ticket_code}` : ''}
                    description={selected?.category}
                    className="max-w-2xl"
                >
                    {selected && (
                        <div className="space-y-5">
                            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
                                <p className="font-semibold text-foreground">{selected.subject}</p>
                                <p className="whitespace-pre-line leading-relaxed text-foreground">{selected.message}</p>
                                {selected.location && <p className="text-xs text-muted-foreground">Lokasi: {selected.location}</p>}
                                {selected.photo_url && (
                                    <img src={selected.photo_url} alt="Bukti pengaduan" className="mt-2 max-h-56 rounded-lg border border-border object-contain" />
                                )}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground">
                                    <span>Pelapor: {selected.reporter_name} &middot; {selected.reporter_phone}</span>
                                    <a
                                        href={toWaUrl(selected.reporter_phone)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                                    >
                                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                        Hubungi via WhatsApp
                                    </a>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <Field>
                                    <FieldLabel htmlFor="c_status" required>Status Pengaduan</FieldLabel>
                                    <Select id="c_status" value={form.data.status} onChange={(e) => form.setData('status', e.target.value)}>
                                        {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </Select>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="c_resp">Tanggapan Resmi Pemerintah Desa</FieldLabel>
                                    <Textarea
                                        id="c_resp"
                                        rows={4}
                                        value={form.data.admin_response}
                                        onChange={(e) => form.setData('admin_response', e.target.value)}
                                        placeholder="Tulis penjelasan tindak lanjut atau solusi..."
                                    />
                                    <FieldError message={form.errors.admin_response} />
                                </Field>
                                <label className="flex cursor-pointer items-center gap-2 text-sm">
                                    <input type="checkbox" checked={form.data.is_public} onChange={(e) => form.setData('is_public', e.target.checked)} className="h-4 w-4 accent-primary" />
                                    Tampilkan pengaduan &amp; tanggapan di halaman publik (NIK &amp; telepon tetap dirahasiakan)
                                </label>
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button type="button" variant="outline" onClick={() => setSelected(null)}>Tutup</Button>
                                    <Button type="submit" disabled={form.processing}>Simpan Tindak Lanjut</Button>
                                </div>
                            </form>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
