import { Head, router, useForm } from '@inertiajs/react';
import { CheckSquare, MessageCircle, Search } from 'lucide-react';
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
import type { BusinessUnitItem, Paginated, RoleOption } from '@/types';

const toWaUrl = (phone: string) => {
    const d = phone.replace(/\D/g, '');
    return `https://wa.me/${d.startsWith('0') ? `62${d.slice(1)}` : d}`;
};

export default function Units({
    units,
    types,
    statuses,
    filters,
}: {
    units: Paginated<BusinessUnitItem>;
    types: RoleOption[];
    statuses: RoleOption[];
    filters: { type: string; status: string; search: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [selected, setSelected] = React.useState<BusinessUnitItem | null>(null);

    const form = useForm({
        verification_status: 'approved',
        rejection_reason: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            '/admin/ekonomi/usaha',
            {
                type: merged.type || undefined,
                status: merged.status || undefined,
                search: merged.search || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const openVerify = (unit: BusinessUnitItem) => {
        setSelected(unit);
        form.clearErrors();
        form.setData({
            verification_status: unit.verification_status === 'pending' ? 'approved' : unit.verification_status,
            rejection_reason: unit.rejection_reason ?? '',
        });
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.put(`/admin/ekonomi/usaha/${selected.id}/verifikasi`, {
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <DashboardLayout title="Verifikasi Usaha (UMKM, BUMDes & KDMP)">
            <Head title="Verifikasi Usaha" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    applyFilter({ search });
                }}
                className="flex flex-wrap items-center gap-2"
            >
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input aria-label="Cari nama usaha atau pemilik" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama usaha / pemilik..." className="pl-9" />
                </div>
                <Select aria-label="Filter kanal usaha" value={filters.type} onChange={(e) => applyFilter({ type: e.target.value })} className="w-auto min-w-[160px]">
                    <option value="">Semua Kanal</option>
                    {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Select>
                <Select aria-label="Filter status verifikasi usaha" value={filters.status} onChange={(e) => applyFilter({ status: e.target.value })} className="w-auto min-w-[180px]">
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
                                <TableHead>Nama Usaha</TableHead>
                                <TableHead>Kanal</TableHead>
                                <TableHead>WhatsApp</TableHead>
                                <TableHead>Produk</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {units.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Tidak ada data usaha.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                units.data.map((u) => (
                                    <TableRow key={u.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{u.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {u.owner_display_name || u.owner?.name || '-'}
                                                {u.dusun ? ` · ${u.dusun.nama}` : ''}
                                            </p>
                                        </TableCell>
                                        <TableCell><Badge variant="secondary">{u.channel_label}</Badge></TableCell>
                                        <TableCell>
                                            <a
                                                href={toWaUrl(u.whatsapp_number)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                            >
                                                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                                {u.whatsapp_number}
                                            </a>
                                        </TableCell>
                                        <TableCell>{u.products_count ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    u.verification_status === 'approved'
                                                        ? 'success'
                                                        : u.verification_status === 'pending'
                                                          ? 'warning'
                                                          : 'destructive'
                                                }
                                            >
                                                {u.status_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button type="button" size="sm" variant="outline" onClick={() => openVerify(u)}>
                                                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                                                Verifikasi
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
                <DialogContent title={selected ? `Verifikasi: ${selected.name}` : ''}>
                    {selected && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="rounded-lg border border-border bg-muted/40 p-3.5 text-xs space-y-1">
                                <p><strong>Pemilik:</strong> {selected.owner_display_name || '-'}</p>
                                <p><strong>Alamat:</strong> {selected.address || '-'}</p>
                                {selected.social_media_url && (
                                    <p>
                                        <strong>Media Sosial:</strong>{' '}
                                        <a
                                            href={selected.social_media_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="break-all text-primary hover:underline"
                                        >
                                            {selected.social_media_label || 'Media Sosial'} ({selected.social_media_url})
                                        </a>
                                    </p>
                                )}
                                {selected.description && <p className="pt-1 leading-relaxed text-muted-foreground">{selected.description}</p>}
                            </div>
                            <Field>
                                <FieldLabel htmlFor="v_status" required>Keputusan Verifikasi</FieldLabel>
                                <Select id="v_status" value={form.data.verification_status} onChange={(e) => form.setData('verification_status', e.target.value)}>
                                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </Select>
                            </Field>
                            {(form.data.verification_status === 'rejected' || form.data.verification_status === 'suspended') && (
                                <Field>
                                    <FieldLabel htmlFor="v_reason" required>Alasan Penolakan / Penangguhan</FieldLabel>
                                    <Textarea id="v_reason" rows={3} value={form.data.rejection_reason} onChange={(e) => form.setData('rejection_reason', e.target.value)} />
                                    <FieldError message={form.errors.rejection_reason} />
                                </Field>
                            )}
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSelected(null)}>Batal</Button>
                                <Button type="submit" disabled={form.processing}>Simpan Keputusan</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
