import { Head, router, usePage} from '@inertiajs/react';
import { Calendar } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatDateId, type GalleryItemType, type Paginated, type SharedProps} from '@/types';

export default function Gallery({
    items,
    albums,
    activeAlbum,
}: {
    items: Paginated<GalleryItemType>;
    albums: string[];
    activeAlbum: string;
}) {
    const { village } = usePage<SharedProps>().props;
    const [selected, setSelected] = React.useState<GalleryItemType | null>(null);

    const selectAlbum = (album: string) => {
        router.get('/galeri', { album: album || undefined }, { preserveState: true, replace: true });
    };

    return (
        <PublicLayout>
            <Head title={`Galeri Foto — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Galeri Dokumentasi</h1>
                    <p className="mt-2 text-muted-foreground">Kumpulan foto kegiatan pemerintahan, sosial, dan pembangunan desa.</p>

                    {albums.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant={activeAlbum === '' ? 'default' : 'outline'}
                                onClick={() => selectAlbum('')}
                            >
                                Semua Album
                            </Button>
                            {albums.map((album) => (
                                <Button
                                    key={album}
                                    type="button"
                                    size="sm"
                                    variant={activeAlbum === album ? 'default' : 'outline'}
                                    onClick={() => selectAlbum(album)}
                                >
                                    {album}
                                </Button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {items.data.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
                        Belum ada foto dokumentasi yang dipublikasikan.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {items.data.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelected(item)}
                                className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <img
                                    src={item.image_url ?? ''}
                                    alt={item.title}
                                    className="aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                />
                                <div className="p-3.5">
                                    <p className="truncate font-heading text-sm font-semibold text-foreground">{item.title}</p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">{item.album}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {items.last_page > 1 && (
                    <div className="mt-10 flex flex-wrap justify-center gap-1.5">
                        {items.links.map((link, i) => (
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
            </div>

            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent
                    title={selected?.title ?? ''}
                    description={selected?.album}
                    className="max-w-3xl"
                >
                    {selected && (
                        <div className="space-y-3">
                            <img
                                src={selected.image_url ?? ''}
                                alt={selected.title}
                                className="max-h-[65vh] w-full rounded-lg object-contain bg-muted"
                            />
                            {selected.caption && (
                                <p className="text-sm leading-relaxed text-foreground">{selected.caption}</p>
                            )}
                            {selected.event_date && (
                                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                    {formatDateId(selected.event_date)}
                                </p>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}
