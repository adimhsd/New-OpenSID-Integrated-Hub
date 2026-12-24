import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, MapPin, MessageCircle, Store } from 'lucide-react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { BusinessUnitItem, ProductItem } from '@/types';

export default function StoreShow({
    store,
    products,
    storeWaUrl,
}: {
    store: BusinessUnitItem;
    products: ProductItem[];
    storeWaUrl: string;
}) {
    const mapsUrl =
        store.maps_open_url ??
        (store.latitude !== null && store.longitude !== null
            ? `https://www.google.com/maps?q=${store.latitude},${store.longitude}`
            : null);

    return (
        <PublicLayout>
            <Head title={`${store.name} — Pasar UMKM`} />

            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <Button asChild variant="ghost" size="sm" className="mb-4">
                        <Link href="/pasar-umkm">
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Kembali ke Pasar UMKM
                        </Link>
                    </Button>

                    <Card className="overflow-hidden">
                        {store.cover_url && (
                            <div className="h-40 w-full overflow-hidden border-b border-border bg-muted sm:h-52 md:h-60">
                                <img
                                    src={store.cover_url}
                                    alt={`Sampul ${store.name}`}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        )}
                        <CardContent className="flex flex-col gap-5 p-6 sm:pt-6 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                {store.logo_url ? (
                                    <img
                                        src={store.logo_url}
                                        alt={store.name}
                                        className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover"
                                    />
                                ) : (
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                                        <Store className="h-9 w-9" aria-hidden="true" />
                                    </div>
                                )}
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant="success">UMKM Terverifikasi</Badge>
                                        {store.dusun && <Badge variant="secondary">{store.dusun.nama}</Badge>}
                                    </div>
                                    <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                                        {store.name}
                                    </h1>
                                    {store.owner_display_name && (
                                        <p className="text-sm text-muted-foreground">
                                            Pemilik: <strong className="text-foreground">{store.owner_display_name}</strong>
                                        </p>
                                    )}
                                    {store.address && (
                                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                            {store.address}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="success">
                                    <a href={storeWaUrl} target="_blank" rel="noopener noreferrer">
                                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                                        Chat WhatsApp
                                    </a>
                                </Button>
                                {store.social_media_url && (
                                    <Button asChild variant="outline">
                                        <a href={store.social_media_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                            {store.social_media_label || 'Media Sosial'}
                                        </a>
                                    </Button>
                                )}
                                {mapsUrl && (
                                    <Button asChild variant="outline">
                                        <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                            Lokasi Peta
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                        {store.description && (
                            <div className="border-t border-border px-6 py-4">
                                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
                                    {store.description}
                                </p>
                            </div>
                        )}
                    </Card>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <h2 className="mb-6 font-heading text-2xl font-bold text-foreground">
                    Produk dari {store.name} ({products.length})
                </h2>

                {products.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
                        Toko ini belum memiliki produk yang tayang.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
