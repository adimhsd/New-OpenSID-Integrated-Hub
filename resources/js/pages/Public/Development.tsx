import { Head, Link, usePage} from '@inertiajs/react';
import { Building2, CalendarDays, ExternalLink, HardHat, Images, MapPin, Wallet } from 'lucide-react';
import * as React from 'react';
import { ProgressBar } from '@/components/charts/BarList';
import { LeafletMap } from '@/components/map/LeafletMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';
import { formatDateId, formatRupiah, type DevelopmentProjectItem, type GoogleMapPayload, type SharedProps } from '@/types';

export default function Development({
    years,
    year,
    projects,
    center,
    areaMap,
}: {
    years: number[];
    year: number | null;
    projects: DevelopmentProjectItem[];
    center: [number, number];
    areaMap?: GoogleMapPayload;
}) {
    const { village } = usePage<SharedProps>().props;
    const [gallery, setGallery] = React.useState<DevelopmentProjectItem | null>(null);
    const [mapMode, setMapMode] = React.useState<'gmap' | 'leaflet'>(areaMap?.embed_url ? 'gmap' : 'leaflet');
    const markers = React.useMemo(
        () =>
            projects
                .filter((p) => p.latitude !== null && p.longitude !== null)
                .map((p) => ({ id: p.id, lat: p.latitude as number, lng: p.longitude as number, title: p.name, subtitle: `Progres ${p.progress}% · ${p.year}` })),
        [projects],
    );

    return (
        <PublicLayout>
            <Head title={`Pembangunan Desa — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Transparansi Pembangunan</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Pembangunan Desa</h1>
                    <p className="mt-2 text-muted-foreground">Progres kegiatan fisik, sumber anggaran, dokumentasi, dan lokasi di peta.</p>
                    {years.length > 0 && (
                        <nav aria-label="Filter tahun" className="mt-5 flex flex-wrap gap-2">
                            {[null, ...years].map((y) => (
                                <Link
                                    key={y ?? 'all'}
                                    href={y ? `/pembangunan?tahun=${y}` : '/pembangunan'}
                                    aria-current={y === year ? 'page' : undefined}
                                    className={cn(
                                        'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium',
                                        y === year ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                                    )}
                                >
                                    {y ?? 'Semua Tahun'}
                                </Link>
                            ))}
                        </nav>
                    )}
                </div>
            </div>

            <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
                {(areaMap?.embed_url || markers.length > 0) && (
                    <section className="space-y-3" aria-label="Peta wilayah dan titik pembangunan">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            {areaMap?.embed_url && markers.length > 0 && (
                                <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih tampilan peta">
                                    <button
                                        type="button"
                                        aria-pressed={mapMode === 'gmap'}
                                        onClick={() => setMapMode('gmap')}
                                        className={cn(
                                            'min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                            mapMode === 'gmap' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted',
                                        )}
                                    >
                                        Peta Wilayah Desa (Google Maps)
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={mapMode === 'leaflet'}
                                        onClick={() => setMapMode('leaflet')}
                                        className={cn(
                                            'min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                            mapMode === 'leaflet' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted',
                                        )}
                                    >
                                        Titik Kegiatan Pembangunan
                                    </button>
                                </div>
                            )}
                            {areaMap?.open_url && (
                                <Button asChild variant="outline" size="sm">
                                    <a href={areaMap.open_url} target="_blank" rel="noreferrer">
                                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                        Buka Area Desa di Google Maps
                                    </a>
                                </Button>
                            )}
                        </div>

                        {mapMode === 'gmap' && areaMap?.embed_url ? (
                            <iframe
                                title={`Peta wilayah ${village.sebutan_desa} ${village.nama_desa} (Google Maps)`}
                                src={areaMap.embed_url}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="h-96 w-full rounded-xl border border-border bg-muted"
                            />
                        ) : (
                            markers.length > 0 && <LeafletMap markers={markers} center={center} label="Peta lokasi kegiatan pembangunan desa" className="h-96" />
                        )}
                    </section>
                )}

                {projects.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Belum ada kegiatan pembangunan yang dipublikasikan.</p>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {projects.map((p) => {
                            const cover = p.photos[0]?.image_url;
                            return (
                                <Card key={p.id} className="overflow-hidden">
                                    {cover ? (
                                        <img src={cover} alt={`Dokumentasi ${p.name}`} loading="lazy" className="aspect-video w-full object-cover" />
                                    ) : (
                                        <div className="flex aspect-video w-full items-center justify-center bg-muted text-muted-foreground">
                                            <HardHat className="h-10 w-10" aria-hidden="true" />
                                        </div>
                                    )}
                                    <CardContent className="space-y-4 p-5">
                                        <div className="space-y-2">
                                            <div className="flex flex-wrap gap-2">
                                                <Badge variant="secondary">{p.year}</Badge>
                                                <Badge variant={p.progress >= 100 ? 'success' : 'warning'}>{p.progress >= 100 ? 'Selesai' : 'Berjalan'}</Badge>
                                            </div>
                                            <h2 className="font-heading text-lg font-bold text-foreground">{p.name}</h2>
                                            {p.description && <p className="text-sm leading-relaxed text-muted-foreground">{p.description}</p>}
                                        </div>
                                        <div className="space-y-1.5">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-muted-foreground">Progres</span>
                                                <span className="font-semibold tabular-nums">{p.progress}%</span>
                                            </div>
                                            <ProgressBar value={p.progress} label={`Progres ${p.name}`} />
                                        </div>
                                        <dl className="grid gap-2 text-sm sm:grid-cols-2">
                                            <div className="flex items-start gap-2"><Wallet className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><div><dt className="sr-only">Anggaran</dt><dd className="font-medium">{formatRupiah(p.budget)}</dd><dd className="text-xs text-muted-foreground">{p.budget_source}</dd></div></div>
                                            <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><div><dt className="sr-only">Lokasi</dt><dd>{p.dusun?.nama ?? p.location ?? '-'}</dd>{p.volume && <dd className="text-xs text-muted-foreground">Volume {p.volume}</dd>}</div></div>
                                            {p.implementer && <div className="flex items-start gap-2"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><div><dt className="sr-only">Pelaksana</dt><dd>{p.implementer}</dd></div></div>}
                                            {p.start_date && <div className="flex items-start gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><div><dt className="sr-only">Jadwal</dt><dd>{formatDateId(p.start_date)}{p.end_date ? ` – ${formatDateId(p.end_date)}` : ''}</dd></div></div>}
                                        </dl>
                                        {p.photos.length > 0 && (
                                            <Button type="button" variant="outline" onClick={() => setGallery(p)}>
                                                <Images className="h-4 w-4" aria-hidden="true" />
                                                Dokumentasi Progres ({p.photos.length})
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>

            <Dialog open={gallery !== null} onOpenChange={(o) => !o && setGallery(null)}>
                <DialogContent title={gallery ? `Dokumentasi: ${gallery.name}` : 'Dokumentasi'} className="max-w-3xl">
                    <div className="grid max-h-[70vh] gap-4 overflow-y-auto sm:grid-cols-2">
                        {gallery?.photos.map((ph) => (
                            <figure key={ph.id} className="space-y-1.5">
                                {ph.image_url && <img src={ph.image_url} alt={ph.caption ?? `Progres ${ph.progress}%`} loading="lazy" className="aspect-video w-full rounded-lg object-cover" />}
                                <figcaption className="text-xs text-muted-foreground">
                                    <span className="font-semibold text-foreground">{ph.progress}%</span>
                                    {ph.taken_at ? ` · ${formatDateId(ph.taken_at)}` : ''}
                                    {ph.caption ? ` · ${ph.caption}` : ''}
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}
