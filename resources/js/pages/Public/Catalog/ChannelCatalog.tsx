import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ExternalLink,
    Landmark,
    MapPin,
    MessageCircle,
    Search,
    ShoppingBag,
    Star,
    Store,
    UserPlus,
} from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { PublicLayout } from '@/layouts/PublicLayout';
import type {
    BusinessUnitItem,
    Paginated,
    ProductCategoryItem,
    ProductItem,
    SharedProps,
} from '@/types';

export default function ChannelCatalog({
    channelType,
    channelTitle,
    channelDescription,
    products,
    categories,
    dusuns,
    stores,
    officialUnit,
    officialWaUrl,
    filters,
}: {
    channelType: 'umkm' | 'bumdes' | 'kdmp';
    channelTitle: string;
    channelDescription: string;
    products: Paginated<ProductItem>;
    categories: ProductCategoryItem[];
    dusuns: Array<{ id: number; nama: string }>;
    stores: BusinessUnitItem[];
    officialUnit: BusinessUnitItem | null;
    officialWaUrl: string | null;
    filters: { q: string; kategori: string; dusun_id: string; unggulan: string };
}) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;
    const roles = user?.roles ?? [];
    const canManageUmkm = roles.includes('umkm_owner') || roles.includes('super_admin');
    const canManageBumdes = roles.includes('bumdes_manager') || roles.includes('super_admin');
    const canManageKdmp = roles.includes('kdmp_manager') || roles.includes('super_admin');

    const [q, setQ] = React.useState(filters.q);
    const basePath =
        channelType === 'bumdes' ? '/bumdes' : channelType === 'kdmp' ? '/kdmp' : '/pasar-umkm';

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, q, ...next };
        router.get(
            basePath,
            {
                q: merged.q || undefined,
                kategori: merged.kategori || undefined,
                dusun_id: merged.dusun_id || undefined,
                unggulan: merged.unggulan || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter({ q });
    };

    const Icon = channelType === 'bumdes' ? Landmark : channelType === 'kdmp' ? ShoppingBag : Store;

    return (
        <PublicLayout>
            <Head title={channelTitle} />

            {/* Hero */}
            <div className="border-b border-border bg-gradient-to-b from-blue-50/70 to-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="max-w-2xl space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="default">
                                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                    {channelType === 'umkm'
                                        ? 'Marketplace Warga'
                                        : channelType === 'bumdes'
                                          ? 'Unit Usaha Resmi Desa'
                                          : 'Koperasi Desa Merah Putih'}
                                </Badge>
                                <Badge variant="success">Pesan Langsung via WhatsApp</Badge>
                            </div>
                            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                                {channelTitle}
                            </h1>
                            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                {channelDescription}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {channelType === 'umkm' ? (
                                <>
                                    {!user && (
                                        <Button asChild>
                                            <Link href="/pasar-umkm/daftar">
                                                <UserPlus className="h-4 w-4" aria-hidden="true" />
                                                Daftarkan Usaha
                                            </Link>
                                        </Button>
                                    )}
                                    {(!user || canManageUmkm) && (
                                        <Button asChild variant="outline">
                                            <Link href="/pasar-umkm/kelola">Kelola UMKM</Link>
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <>
                                    {officialWaUrl && (
                                        <Button asChild variant="success">
                                            <a href={officialWaUrl} target="_blank" rel="noopener noreferrer">
                                                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                                Hubungi Pengelola
                                            </a>
                                        </Button>
                                    )}
                                    {officialUnit?.social_media_url && (
                                        <Button asChild variant="outline">
                                            <a href={officialUnit.social_media_url} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                                {officialUnit.social_media_label || 'Media Sosial'}
                                            </a>
                                        </Button>
                                    )}
                                    {officialUnit?.maps_open_url && (
                                        <Button asChild variant="outline">
                                            <a href={officialUnit.maps_open_url} target="_blank" rel="noopener noreferrer">
                                                <MapPin className="h-4 w-4" aria-hidden="true" />
                                                Lokasi Peta
                                            </a>
                                        </Button>
                                    )}
                                    {((channelType === 'bumdes' && canManageBumdes) ||
                                        (channelType === 'kdmp' && canManageKdmp)) && (
                                        <Button asChild variant="outline">
                                            <Link href={`${basePath}/kelola`}>
                                                Kelola {channelType === 'bumdes' ? 'BUMDes' : 'KDMP'}
                                            </Link>
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {officialUnit?.cover_url && (
                        <div className="mt-5 h-36 w-full overflow-hidden rounded-xl border border-border bg-muted sm:h-48">
                            <img
                                src={officialUnit.cover_url}
                                alt={`Sampul ${officialUnit.name}`}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    )}

                    {officialUnit?.address && (
                        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            <span>{officialUnit.address}</span>
                        </p>
                    )}

                    {/* Filter */}
                    <div className="mt-7 space-y-3">
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant={filters.kategori === '' && filters.unggulan === '' ? 'default' : 'outline'}
                                onClick={() => applyFilter({ kategori: '', unggulan: '' })}
                            >
                                Semua Produk
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={filters.unggulan === '1' ? 'default' : 'outline'}
                                onClick={() => applyFilter({ unggulan: filters.unggulan === '1' ? '' : '1' })}
                            >
                                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                                Unggulan
                            </Button>
                            {categories.map((cat) => (
                                <Button
                                    key={cat.id}
                                    type="button"
                                    size="sm"
                                    variant={filters.kategori === cat.slug ? 'default' : 'outline'}
                                    onClick={() => applyFilter({ kategori: cat.slug })}
                                >
                                    {cat.name}
                                </Button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
                            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Cari nama produk..."
                                    aria-label="Cari produk"
                                    className="pl-9"
                                />
                            </div>
                            {channelType === 'umkm' && dusuns.length > 0 && (
                                <Select
                                    value={filters.dusun_id}
                                    aria-label="Filter dusun"
                                    onChange={(e) => applyFilter({ dusun_id: e.target.value })}
                                    className="w-auto min-w-[160px]"
                                >
                                    <option value="">Semua Dusun</option>
                                    {dusuns.map((d) => (
                                        <option key={d.id} value={String(d.id)}>{d.nama}</option>
                                    ))}
                                </Select>
                            )}
                            <Button type="submit" variant="outline">Cari</Button>
                        </form>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
                {/* Daftar Produk */}
                <section className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                            Katalog Produk ({products.total})
                        </h2>
                    </div>

                    {products.data.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
                            Belum ada produk yang cocok dengan pencarian Anda.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {products.data.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}

                    {products.last_page > 1 && (
                        <div className="flex flex-wrap justify-center gap-1.5 pt-4">
                            {products.links.map((link, i) => (
                                <Button
                                    key={i}
                                    size="sm"
                                    variant={link.active ? 'default' : 'outline'}
                                    disabled={!link.url}
                                    onClick={() => link.url && router.visit(link.url)}
                                >
                                    <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                </Button>
                            ))}
                        </div>
                    )}
                </section>

                {/* Direktori Toko UMKM (khusus /pasar-umkm) */}
                {channelType === 'umkm' && stores.length > 0 && (
                    <section className="space-y-4 border-t border-border pt-10">
                        <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                            Direktori Pelaku UMKM Terverifikasi ({stores.length})
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {stores.map((store) => (
                                <Link key={store.id} href={store.public_url} className="group">
                                    <Card className="h-full overflow-hidden transition-colors group-hover:border-primary/40">
                                        {store.cover_url && (
                                            <div className="h-24 w-full overflow-hidden border-b border-border bg-muted">
                                                <img
                                                    src={store.cover_url}
                                                    alt={`Sampul ${store.name}`}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <CardContent className="flex items-start gap-3.5 p-4 sm:p-4 sm:pt-4">
                                            {store.logo_url ? (
                                                <img src={store.logo_url} alt={store.name} className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover" />
                                            ) : (
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                                                    <Store className="h-6 w-6" aria-hidden="true" />
                                                </div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate font-heading font-bold text-foreground group-hover:text-primary">
                                                    {store.name}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {store.owner_display_name || 'Pelaku UMKM'}
                                                    {store.dusun ? ` · ${store.dusun.nama}` : ''}
                                                </p>
                                                <Badge variant="secondary" className="mt-2">
                                                    {store.products_count ?? 0} produk
                                                </Badge>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
