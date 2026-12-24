import { Link } from '@inertiajs/react';
import { MapPin, ShoppingBag, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatRupiah, type ProductItem } from '@/types';

const availabilityVariant = (status: ProductItem['availability_status']) => {
    switch (status) {
        case 'available':
            return 'success' as const;
        case 'limited':
            return 'warning' as const;
        case 'out_of_stock':
            return 'destructive' as const;
        default:
            return 'secondary' as const;
    }
};

export function ProductCard({
    product,
    showChannelBadge = false,
}: {
    product: ProductItem;
    showChannelBadge?: boolean;
}) {
    const hasDiscount =
        product.discount_price !== null &&
        product.discount_price > 0 &&
        product.discount_price < product.price;

    return (
        <Link href={product.public_url} className="group focus-visible:outline-none">
            <Card className="flex h-full flex-col overflow-hidden transition-colors duration-150 group-hover:border-primary/40 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    {product.primary_image_url ? (
                        <img
                            src={product.primary_image_url}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <ShoppingBag className="h-10 w-10 opacity-35" aria-hidden="true" />
                        </div>
                    )}

                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                        {product.is_featured && (
                            <Badge variant="warning" className="shadow-xs">
                                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                                Unggulan
                            </Badge>
                        )}
                        {showChannelBadge && product.business_unit && (
                            <Badge variant="primary" className="shadow-xs">
                                {product.business_unit.type === 'kdmp'
                                    ? 'KDMP'
                                    : product.business_unit.type === 'bumdes'
                                      ? 'BUMDes'
                                      : 'UMKM'}
                            </Badge>
                        )}
                    </div>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-4 sm:pt-4">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="truncate text-[11px] font-medium text-muted-foreground">
                                {product.category?.name || 'Produk Desa'}
                            </span>
                            <Badge variant={availabilityVariant(product.availability_status)}>
                                {product.availability_label}
                            </Badge>
                        </div>
                        <h3 className="line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground group-hover:text-primary sm:text-base">
                            {product.name}
                        </h3>
                    </div>

                    <div className="space-y-1.5 border-t border-border pt-2.5">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-heading text-base font-bold text-primary sm:text-lg">
                                {formatRupiah(product.effective_price)}
                            </span>
                            <span className="text-xs text-muted-foreground">/ {product.unit}</span>
                            {hasDiscount && (
                                <span className="text-xs text-muted-foreground line-through">
                                    {formatRupiah(product.price)}
                                </span>
                            )}
                        </div>
                        {product.business_unit && (
                            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                                <span className="truncate">{product.business_unit.name}</span>
                                {product.business_unit.dusun && (
                                    <span className="hidden sm:inline">&middot; {product.business_unit.dusun.nama}</span>
                                )}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
