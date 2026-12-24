import { Head, router, useForm } from '@inertiajs/react';
import { PackageCheck, Search, Star } from 'lucide-react';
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
import { formatRupiah, type Paginated, type ProductItem, type RoleOption } from '@/types';

export default function Products({
    products,
    types,
    statuses,
    filters,
}: {
    products: Paginated<ProductItem>;
    types: RoleOption[];
    statuses: RoleOption[];
    filters: { type: string; status: string; featured: string; search: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [selected, setSelected] = React.useState<ProductItem | null>(null);

    const form = useForm({
        approval_status: 'approved',
        rejection_reason: '',
        is_featured: false,
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            '/admin/ekonomi/produk',
            {
                type: merged.type || undefined,
                status: merged.status || undefined,
                featured: merged.featured || undefined,
                search: merged.search || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const openModerate = (p: ProductItem) => {
        setSelected(p);
        form.clearErrors();
        form.setData({
            approval_status: p.approval_status === 'pending' ? 'approved' : p.approval_status,
            rejection_reason: p.rejection_reason ?? '',
            is_featured: p.is_featured,
        });
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!selected) return;
        form.put(`/admin/ekonomi/produk/${selected.id}/moderasi`, {
            onSuccess: () => setSelected(null),
        });
    };

    return (
        <DashboardLayout title="Moderasi & Produk Unggulan">
            <Head title="Moderasi Produk" />

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    applyFilter({ search });
                }}
                className="flex flex-wrap items-center gap-2"
            >
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input aria-label="Cari nama produk" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama produk..." className="pl-9" />
                </div>
                <Select aria-label="Filter kanal produk" value={filters.type} onChange={(e) => applyFilter({ type: e.target.value })} className="w-auto min-w-[150px]">
                    <option value="">Semua Kanal</option>
                    {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Select>
                <Select aria-label="Filter status moderasi produk" value={filters.status} onChange={(e) => applyFilter({ status: e.target.value })} className="w-auto min-w-[170px]">
                    <option value="">Semua Status</option>
                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
                <Button
                    type="button"
                    variant={filters.featured === '1' ? 'default' : 'outline'}
                    onClick={() => applyFilter({ featured: filters.featured === '1' ? '' : '1' })}
                >
                    <Star className="h-4 w-4" aria-hidden="true" />
                    Unggulan
                </Button>
            </form>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produk &amp; Usaha</TableHead>
                                <TableHead>Harga</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Unggulan</TableHead>
                                <TableHead>Klik WA</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Tidak ada produk.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                products.data.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{p.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {p.business_unit?.name} ({p.business_unit?.channel_label})
                                            </p>
                                        </TableCell>
                                        <TableCell className="font-medium text-primary">
                                            {formatRupiah(p.effective_price)} <span className="text-xs font-normal text-muted-foreground">/ {p.unit}</span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    p.approval_status === 'approved'
                                                        ? 'success'
                                                        : p.approval_status === 'rejected'
                                                          ? 'destructive'
                                                          : 'warning'
                                                }
                                            >
                                                {p.approval_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={p.is_featured ? 'default' : 'ghost'}
                                                aria-label={p.is_featured ? 'Hapus dari unggulan' : 'Tandai unggulan'}
                                                onClick={() => router.put(`/admin/ekonomi/produk/${p.id}/unggulan`, {}, { preserveScroll: true })}
                                            >
                                                <Star className={`h-4 w-4 ${p.is_featured ? 'fill-current' : ''}`} aria-hidden="true" />
                                            </Button>
                                        </TableCell>
                                        <TableCell className="text-sm font-medium text-emerald-700">{p.wa_click_count}</TableCell>
                                        <TableCell className="text-right">
                                            <Button type="button" size="sm" variant="outline" onClick={() => openModerate(p)}>
                                                <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                                Moderasi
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
                <DialogContent title={selected ? `Moderasi: ${selected.name}` : ''}>
                    {selected && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Field>
                                <FieldLabel htmlFor="m_status" required>Keputusan Moderasi</FieldLabel>
                                <Select id="m_status" value={form.data.approval_status} onChange={(e) => form.setData('approval_status', e.target.value)}>
                                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </Select>
                            </Field>
                            {form.data.approval_status === 'rejected' && (
                                <Field>
                                    <FieldLabel htmlFor="m_reason" required>Alasan Revisi</FieldLabel>
                                    <Textarea id="m_reason" rows={3} value={form.data.rejection_reason} onChange={(e) => form.setData('rejection_reason', e.target.value)} />
                                    <FieldError message={form.errors.rejection_reason} />
                                </Field>
                            )}
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                                <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} className="h-4 w-4 accent-primary" />
                                Tandai sebagai Produk Unggulan (tampil di Beranda)
                            </label>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSelected(null)}>Batal</Button>
                                <Button type="submit" disabled={form.processing}>Simpan</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
