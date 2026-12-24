import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ExternalLink,
    MapPin,
    MessageCircle,
    Share2,
    ShoppingBag,
    Star,
    Store,
} from 'lucide-react';
import * as React from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatRupiah, type ProductItem } from '@/types';

export default function ProductShow({
    channelType,
    channelLabel,
    product,
    related,
    waOrderPath,
    availabilityLabel,
}: {
    channelType: 'umkm' | 'bumdes' | 'kdmp';
    channelLabel: string;
    product: ProductItem;
    related: ProductItem[];
    waOrderPath: string;
    availabilityLabel: string;
}) {
    const images = product.images ?? [];
    const [activeImg, setActiveImg] = React.useState<string | null>(
        images[0]?.image_url ?? product.primary_image_url,
    );

    const backUrl =
        channelType === 'bumdes' ? '/bumdes' : channelType === 'kdmp' ? '/kdmp' : '/pasar-umkm';

    const hasDiscount =
        product.discount_price !== null &&
        product.discount_price > 0 &&
        product.discount_price < product.price;

    const unit = product.business_unit;
    const mapsUrl =
        unit?.maps_open_url ??
        (unit && unit.latitude !== null && unit.longitude !== null
            ? `https://www.google.com/maps?q=${unit.latitude},${unit.longitude}`
            : null);

    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareWaUrl = `https://wa.me/?text=${encodeURIComponent(
        `${product.name} (${formatRupiah(product.effective_price)} / ${product.unit}) di ${channelLabel}\n${shareUrl}`,
    )}`;

    return (
        <PublicLayout>
            <Head title={`${product.name} — ${channelLabel}`} />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" size="sm" className="mb-6">
                    <Link href={backUrl}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke {channelType === 'umkm' ? 'Pasar UMKM' : channelType === 'bumdes' ? 'BUMDes' : 'KDMP'}
                    </Link>
                </Button>

                <div className="grid gap-8 lg:grid-cols-2">
                    {/* Galeri Foto */}
                    <div className="space-y-3">
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
                            {activeImg ? (
                                <img src={activeImg} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                    <ShoppingBag className="h-16 w-16 opacity-30" aria-hidden="true" />
                                </div>
                            )}
                        </div>
                        {images.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {images.map((img) => (
                                    <button
                                        key={img.id}
                                        type="button"
                                        onClick={() => setActiveImg(img.image_url)}
                                        className={`h-16 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-colors ${
                                            activeImg === img.image_url ? 'border-primary' : 'border-border'
                                        }`}
                                    >
                                        <img src={img.image_url ?? ''} alt={product.name} className="h-full w-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info Produk & Tombol WA */}
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                                {product.category && <Badge variant="default">{product.category.name}</Badge>}
                                {product.is_featured && (
                                    <Badge variant="warning">
                                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                                        Produk Unggulan
                                    </Badge>
                                )}
                                <Badge
                                    variant={
                                        product.availability_status === 'available'
                                            ? 'success'
                                            : product.availability_status === 'out_of_stock'
                                              ? 'destructive'
                                              : 'warning'
                                    }
                                >
                                    {availabilityLabel}
                                </Badge>
                            </div>

                            <h1 className="font-heading text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                                {product.name}
                            </h1>

                            <div className="flex flex-wrap items-baseline gap-2.5">
                                <span className="font-heading text-3xl font-bold text-primary">
                                    {formatRupiah(product.effective_price)}
                                </span>
                                <span className="text-sm text-muted-foreground">/ {product.unit}</span>
                                {hasDiscount && (
                                    <span className="text-base text-muted-foreground line-through">
                                        {formatRupiah(product.price)}
                                    </span>
                                )}
                            </div>

                            {product.stock_qty !== null && (
                                <p className="text-xs text-muted-foreground">
                                    Perkiraan stok: <strong className="text-foreground">{product.stock_qty} {product.unit}</strong>
                                </p>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button asChild size="lg" variant="success" className="flex-1 sm:flex-none">
                                <a href={waOrderPath} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                                    Pesan via WhatsApp
                                </a>
                            </Button>
                            <Button asChild size="lg" variant="outline">
                                <a href={shareWaUrl} target="_blank" rel="noopener noreferrer">
                                    <Share2 className="h-4 w-4" aria-hidden="true" />
                                    Bagikan
                                </a>
                            </Button>
                        </div>

                        <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
                            Klik <strong>Pesan via WhatsApp</strong> untuk langsung terhubung ke penjual dengan pesan otomatis berisi nama produk &amp; harga. Negosiasi, pembayaran, dan pengiriman dilakukan langsung bersama penjual.
                        </p>

                        {product.description && (
                            <div className="space-y-2 border-t border-border pt-5">
                                <h2 className="font-heading text-base font-bold text-foreground">Deskripsi Produk</h2>
                                <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-foreground">
                                    {product.description}
                                </p>
                            </div>
                        )}

                        {unit && (
                            <Card>
                                <CardContent className="space-y-3 p-4 sm:pt-6">
                                    <div className="flex items-center gap-3">
                                        {unit.logo_url ? (
                                            <img src={unit.logo_url} alt={unit.name} className="h-12 w-12 rounded-lg border border-border object-cover" />
                                        ) : (
                                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-primary">
                                                <Store className="h-5 w-5" aria-hidden="true" />
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <Link href={unit.public_url} className="font-heading font-bold text-foreground hover:text-primary">
                                                {unit.name}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {unit.owner_display_name || unit.channel_label}
                                                {unit.dusun ? ` · ${unit.dusun.nama}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    {unit.address && (
                                        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                                            <span>{unit.address}</span>
                                        </p>
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        <Button asChild size="sm" variant="outline">
                                            <Link href={unit.public_url}>Kunjungi Etalase</Link>
                                        </Button>
                                        {unit.social_media_url && (
                                            <Button asChild size="sm" variant="ghost">
                                                <a href={unit.social_media_url} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                    {unit.social_media_label || 'Media Sosial'}
                                                </a>
                                            </Button>
                                        )}
                                        {mapsUrl && (
                                            <Button asChild size="sm" variant="ghost">
                                                <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Buka Peta
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {related.length > 0 && (
                    <section className="mt-14 border-t border-border pt-10">
                        <h2 className="mb-6 font-heading text-xl font-bold text-foreground sm:text-2xl">
                            Produk Lainnya
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                            {related.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
