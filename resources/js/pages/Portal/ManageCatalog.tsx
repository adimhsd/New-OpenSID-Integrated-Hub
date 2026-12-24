import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    ExternalLink,
    MessageCircle,
    Package,
    Pencil,
    Plus,
    Save,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import {
    formatRupiah,
    type BusinessUnitItem,
    type ProductItem,
    type RoleOption,
} from '@/types';

export default function ManageCatalog({
    channelType,
    manageBaseUrl,
    unit,
    products,
    categories,
    dusuns,
    availabilityOptions,
    stats,
}: {
    channelType: 'umkm' | 'bumdes' | 'kdmp';
    manageBaseUrl: string;
    unit: BusinessUnitItem;
    products: ProductItem[];
    categories: Array<{ id: number; name: string }>;
    dusuns: Array<{ id: number; nama: string }>;
    availabilityOptions: RoleOption[];
    stats: {
        total_products: number;
        approved_products: number;
        featured_products: number;
        total_wa_clicks: number;
    };
}) {
    const [tab, setTab] = React.useState<'produk' | 'profil'>('produk');
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<ProductItem | null>(null);

    const profileForm = useForm({
        name: unit.name ?? '',
        owner_display_name: unit.owner_display_name ?? '',
        whatsapp_number: unit.whatsapp_number ?? '',
        social_media_url: unit.social_media_url ?? '',
        dusun_id: unit.dusun_id ? String(unit.dusun_id) : '',
        address: unit.address ?? '',
        description: unit.description ?? '',
        maps_url:
            unit.maps_url ??
            (unit.latitude !== null && unit.longitude !== null ? `${unit.latitude}, ${unit.longitude}` : ''),
        logo: null as File | null,
        cover: null as File | null,
    });

    const productForm = useForm({
        category_id: '',
        name: '',
        description: '',
        price: '',
        discount_price: '',
        unit: 'pcs',
        stock_qty: '',
        availability_status: 'available',
        is_active: true,
        images: [] as File[],
    });

    const openCreate = () => {
        setEditing(null);
        productForm.clearErrors();
        productForm.setData({
            category_id: categories[0] ? String(categories[0].id) : '',
            name: '',
            description: '',
            price: '',
            discount_price: '',
            unit: 'pcs',
            stock_qty: '',
            availability_status: 'available',
            is_active: true,
            images: [],
        });
        setOpen(true);
    };

    const openEdit = (item: ProductItem) => {
        setEditing(item);
        productForm.clearErrors();
        productForm.setData({
            category_id: item.category_id ? String(item.category_id) : '',
            name: item.name,
            description: item.description ?? '',
            price: String(item.price),
            discount_price: item.discount_price ? String(item.discount_price) : '',
            unit: item.unit,
            stock_qty: item.stock_qty !== null ? String(item.stock_qty) : '',
            availability_status: item.availability_status,
            is_active: item.is_active,
            images: [],
        });
        setOpen(true);
    };

    const submitProfile = (e: FormEvent) => {
        e.preventDefault();
        profileForm.post(`${manageBaseUrl}/profil`, {
            forceFormData: true,
            onSuccess: () => profileForm.setData((p) => ({ ...p, logo: null, cover: null })),
        });
    };

    const submitProduct = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `${manageBaseUrl}/produk/${editing.id}` : `${manageBaseUrl}/produk`;
        productForm.post(url, {
            forceFormData: true,
            onSuccess: () => setOpen(false),
        });
    };

    const title =
        channelType === 'bumdes'
            ? 'Kelola BUMDes'
            : channelType === 'kdmp'
              ? 'Kelola KDMP (Koperasi Desa Merah Putih)'
              : 'Kelola Pasar UMKM';

    return (
        <DashboardLayout title={title}>
            <Head title={title} />

            {/* Status Verifikasi */}
            {channelType === 'umkm' && unit.verification_status !== 'approved' && (
                <div
                    role="status"
                    className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                        unit.verification_status === 'rejected' || unit.verification_status === 'suspended'
                            ? 'border-red-200 bg-red-50 text-red-900'
                            : 'border-amber-200 bg-amber-50 text-amber-950'
                    }`}
                >
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div>
                        <p className="font-semibold">Status Usaha: {unit.status_label}</p>
                        <p className="mt-0.5 text-xs leading-relaxed">
                            {unit.verification_status === 'pending'
                                ? 'Anda sudah dapat melengkapi profil dan mengunggah produk. Usaha & produk akan tampil publik setelah diverifikasi Administrator Desa.'
                                : unit.rejection_reason || 'Silakan perbarui profil usaha Anda untuk diajukan ulang.'}
                        </p>
                    </div>
                </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Card>
                    <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">Total Produk</p>
                        <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-primary">
                            <Package className="h-5 w-5" aria-hidden="true" />
                            {stats.total_products}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">Produk Tayang</p>
                        <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-success">
                            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                            {stats.approved_products}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">Produk Unggulan</p>
                        <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-amber-700">
                            <Star className="h-5 w-5" aria-hidden="true" />
                            {stats.featured_products}
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground">Klik Pesan WA</p>
                        <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-emerald-700">
                            <MessageCircle className="h-5 w-5" aria-hidden="true" />
                            {stats.total_wa_clicks}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Tab Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                    <Button type="button" variant={tab === 'produk' ? 'default' : 'outline'} onClick={() => setTab('produk')}>
                        Katalog Produk ({products.length})
                    </Button>
                    <Button type="button" variant={tab === 'profil' ? 'default' : 'outline'} onClick={() => setTab('profil')}>
                        Profil Usaha &amp; WhatsApp
                    </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm">
                        <Link href={unit.public_url}>
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            Etalase Publik
                        </Link>
                    </Button>
                    {tab === 'produk' && (
                        <Button type="button" size="sm" onClick={openCreate}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Tambah Produk
                        </Button>
                    )}
                </div>
            </div>

            {tab === 'produk' ? (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produk</TableHead>
                                    <TableHead>Harga</TableHead>
                                    <TableHead>Ketersediaan</TableHead>
                                    <TableHead>Status Moderasi</TableHead>
                                    <TableHead>Klik WA</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                            Belum ada produk. Klik &ldquo;Tambah Produk&rdquo; untuk mulai mengisi katalog.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    products.map((p) => (
                                        <TableRow key={p.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {p.primary_image_url ? (
                                                        <img src={p.primary_image_url} alt={p.name} className="h-11 w-11 rounded-lg border border-border object-cover" />
                                                    ) : (
                                                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                                            <Package className="h-5 w-5" aria-hidden="true" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium text-foreground">
                                                            {p.name}
                                                            {p.is_featured && (
                                                                <Star className="ml-1 inline h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-label="Unggulan" />
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {p.category?.name || 'Tanpa Kategori'}
                                                            {p.stock_qty !== null ? ` · Stok ${p.stock_qty}` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <p className="font-semibold text-primary">{formatRupiah(p.effective_price)}</p>
                                                <p className="text-xs text-muted-foreground">/ {p.unit}</p>
                                            </TableCell>
                                            <TableCell>
                                                <Select
                                                    value={p.availability_status}
                                                    aria-label={`Ubah ketersediaan ${p.name}`}
                                                    onChange={(e) =>
                                                        router.put(`${manageBaseUrl}/produk/${p.id}/ketersediaan`, {
                                                            availability_status: e.target.value,
                                                            is_active: p.is_active,
                                                        }, { preserveScroll: true })
                                                    }
                                                    className="h-9 min-w-[130px] text-xs"
                                                >
                                                    {availabilityOptions.map((o) => (
                                                        <option key={o.value} value={o.value}>{o.label}</option>
                                                    ))}
                                                </Select>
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
                                                {p.rejection_reason && (
                                                    <p className="mt-1 max-w-[180px] text-[11px] text-destructive">
                                                        {p.rejection_reason}
                                                    </p>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-sm font-medium text-emerald-700">
                                                {p.wa_click_count}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="inline-flex gap-1">
                                                    <Button type="button" size="sm" variant="ghost" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>
                                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive hover:bg-red-50"
                                                        onClick={() => window.confirm(`Hapus produk "${p.name}"?`) && router.delete(`${manageBaseUrl}/produk/${p.id}`)}
                                                        aria-label={`Hapus ${p.name}`}
                                                    >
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
            ) : (
                <Card className="max-w-3xl">
                    <CardHeader>
                        <CardTitle>Profil Usaha &amp; Nomor WhatsApp</CardTitle>
                        <CardDescription>
                            Pastikan nomor WhatsApp aktif agar tombol &ldquo;Pesan via WhatsApp&rdquo; langsung terhubung ke pembeli.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitProfile} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="u_name" required>Nama Usaha / Unit</FieldLabel>
                                    <Input id="u_name" value={profileForm.data.name} onChange={(e) => profileForm.setData('name', e.target.value)} />
                                    <FieldError message={profileForm.errors.name} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="u_owner">Nama Pemilik / Pengurus</FieldLabel>
                                    <Input id="u_owner" value={profileForm.data.owner_display_name} onChange={(e) => profileForm.setData('owner_display_name', e.target.value)} />
                                </Field>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="u_wa" required>Nomor WhatsApp Pemesanan</FieldLabel>
                                    <Input id="u_wa" value={profileForm.data.whatsapp_number} onChange={(e) => profileForm.setData('whatsapp_number', e.target.value)} placeholder="0812xxxxxxxx" />
                                    <FieldError message={profileForm.errors.whatsapp_number} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="u_dusun">Wilayah Dusun</FieldLabel>
                                    <Select id="u_dusun" value={profileForm.data.dusun_id} onChange={(e) => profileForm.setData('dusun_id', e.target.value)}>
                                        <option value="">Pilih Dusun</option>
                                        {dusuns.map((d) => <option key={d.id} value={String(d.id)}>{d.nama}</option>)}
                                    </Select>
                                </Field>
                            </div>
                            <Field>
                                <FieldLabel htmlFor="u_sosmed">Media Sosial Usaha (Opsional)</FieldLabel>
                                <Input
                                    id="u_sosmed"
                                    value={profileForm.data.social_media_url}
                                    onChange={(e) => profileForm.setData('social_media_url', e.target.value)}
                                    placeholder="https://instagram.com/usahakita atau https://tiktok.com/@usahakita"
                                />
                                <FieldHint>Cukup 1 tautan akun (Instagram, TikTok, Facebook, dsb.) bila ada.</FieldHint>
                                <FieldError message={profileForm.errors.social_media_url} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="u_addr">Alamat Lengkap</FieldLabel>
                                <Input id="u_addr" value={profileForm.data.address} onChange={(e) => profileForm.setData('address', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="u_desc">Deskripsi Usaha</FieldLabel>
                                <Textarea id="u_desc" rows={3} value={profileForm.data.description} onChange={(e) => profileForm.setData('description', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="u_maps">Pin Lokasi Google Maps (Opsional)</FieldLabel>
                                <Input
                                    id="u_maps"
                                    value={profileForm.data.maps_url}
                                    onChange={(e) => profileForm.setData('maps_url', e.target.value)}
                                    placeholder="https://maps.app.goo.gl/... atau https://share.google/... atau -6.9175, 108.485"
                                />
                                <FieldHint>
                                    Buka Google Maps, arahkan pin ke lokasi usaha, pilih Bagikan &rarr; Salin tautan, lalu tempel di sini.
                                </FieldHint>
                                <FieldError message={profileForm.errors.maps_url} />
                                {unit.maps_open_url && (
                                    <a
                                        href={unit.maps_open_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                                    >
                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                        Lihat pin lokasi tersimpan di Google Maps
                                    </a>
                                )}
                            </Field>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="u_logo">Logo / Foto Usaha</FieldLabel>
                                    {unit.logo_url && (
                                        <img
                                            src={unit.logo_url}
                                            alt={`Logo ${unit.name}`}
                                            className="mb-2 h-16 w-16 rounded-lg border border-border object-cover"
                                        />
                                    )}
                                    <input
                                        id="u_logo"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => profileForm.setData('logo', e.target.files?.[0] ?? null)}
                                        className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                                    />
                                    <FieldError message={profileForm.errors.logo} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="u_cover">Foto Sampul (Opsional)</FieldLabel>
                                    {unit.cover_url && (
                                        <img
                                            src={unit.cover_url}
                                            alt={`Sampul ${unit.name}`}
                                            className="mb-2 h-24 w-full rounded-lg border border-border object-cover"
                                        />
                                    )}
                                    <input
                                        id="u_cover"
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={(e: ChangeEvent<HTMLInputElement>) => profileForm.setData('cover', e.target.files?.[0] ?? null)}
                                        className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                                    />
                                    <FieldHint>Ditampilkan sebagai banner di halaman etalase toko &amp; direktori. Maks. 3 MB.</FieldHint>
                                    <FieldError message={profileForm.errors.cover} />
                                </Field>
                            </div>
                            <Button type="submit" disabled={profileForm.processing}>
                                <Save className="h-4 w-4" aria-hidden="true" />
                                {profileForm.processing ? 'Menyimpan...' : 'Simpan Profil Usaha'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Modal Produk */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent title={editing ? 'Edit Produk' : 'Tambah Produk Baru'} className="max-w-2xl">
                    <form onSubmit={submitProduct} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="p_name" required>Nama Produk</FieldLabel>
                            <Input id="p_name" value={productForm.data.name} onChange={(e) => productForm.setData('name', e.target.value)} />
                            <FieldError message={productForm.errors.name} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="p_cat">Kategori</FieldLabel>
                                <Select id="p_cat" value={productForm.data.category_id} onChange={(e) => productForm.setData('category_id', e.target.value)}>
                                    <option value="">Tanpa Kategori</option>
                                    {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_unit" required>Satuan</FieldLabel>
                                <Input id="p_unit" placeholder="pcs / bungkus / kg / paket" value={productForm.data.unit} onChange={(e) => productForm.setData('unit', e.target.value)} />
                                <FieldError message={productForm.errors.unit} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="p_price" required>Harga (Rp)</FieldLabel>
                                <Input id="p_price" type="number" min={100} value={productForm.data.price} onChange={(e) => productForm.setData('price', e.target.value)} />
                                <FieldError message={productForm.errors.price} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_disc">Harga Promo (Opsional)</FieldLabel>
                                <Input id="p_disc" type="number" min={0} value={productForm.data.discount_price} onChange={(e) => productForm.setData('discount_price', e.target.value)} />
                                <FieldError message={productForm.errors.discount_price} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_stock">Perkiraan Stok</FieldLabel>
                                <Input id="p_stock" type="number" min={0} value={productForm.data.stock_qty} onChange={(e) => productForm.setData('stock_qty', e.target.value)} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="p_avail" required>Status Ketersediaan</FieldLabel>
                            <Select id="p_avail" value={productForm.data.availability_status} onChange={(e) => productForm.setData('availability_status', e.target.value)}>
                                {availabilityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </Select>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p_desc">Deskripsi Produk</FieldLabel>
                            <Textarea id="p_desc" rows={3} value={productForm.data.description} onChange={(e) => productForm.setData('description', e.target.value)} />
                        </Field>

                        {editing && (editing.images?.length ?? 0) > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted-foreground">Foto Saat Ini:</p>
                                <div className="flex flex-wrap gap-2">
                                    {editing.images?.map((img) => (
                                        <div key={img.id} className="relative">
                                            <img src={img.image_url ?? ''} alt="" className="h-16 w-16 rounded-lg border border-border object-cover" />
                                            <button
                                                type="button"
                                                aria-label="Hapus foto produk"
                                                onClick={() => router.delete(`${manageBaseUrl}/produk/foto/${img.id}`, { preserveScroll: true })}
                                                className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-destructive text-white"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <Field>
                            <FieldLabel htmlFor="p_imgs">Unggah Foto Produk (Maks. 4 Foto)</FieldLabel>
                            <input
                                id="p_imgs"
                                type="file"
                                multiple
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    productForm.setData('images', Array.from(e.target.files ?? []).slice(0, 4))
                                }
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldHint>Otomatis dikonversi ke WebP. Maksimal 3 MB per foto.</FieldHint>
                            <FieldError message={productForm.errors.images} />
                        </Field>

                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={productForm.data.is_active} onChange={(e) => productForm.setData('is_active', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Aktifkan produk ini
                        </label>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={productForm.processing}>Simpan Produk</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
