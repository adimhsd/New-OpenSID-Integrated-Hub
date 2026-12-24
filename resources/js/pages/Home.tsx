import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    FileText,
    Landmark,
    MapPin,
    MessageSquareWarning,
    Newspaper,
    ShoppingBag,
    Store,
    UsersRound,
} from 'lucide-react';
import * as React from 'react';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import { cn } from '@/lib/utils';
import {
    formatDateId,
    type ActiveHeroSlide,
    type AgendaItem,
    type ArticleItem,
    type GalleryItemType,
    type ProductItem,
    type VillageProfile,
} from '@/types';

interface HomeProps {
    profile: VillageProfile;
    stats: {
        dusun: number;
        rw: number;
        rt: number;
        officials: number;
        articles: number;
        documents: number;
        residents: number;
        families: number;
    };
    latestArticles: ArticleItem[];
    upcomingAgendas: AgendaItem[];
    officials: Array<{ id: number; name: string; jabatan: string; photo_url: string | null }>;
    latestGallery: GalleryItemType[];
    featuredProducts: ProductItem[];
    heroSlides?: ActiveHeroSlide[];
}

const pillars = [
    {
        title: 'Profil & Pemerintahan',
        description: 'Visi misi, struktur organisasi perangkat desa, dokumen PPID, dan berita kegiatan resmi.',
        href: '/profil',
        icon: Building2,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
    {
        title: 'Layanan Administrasi & SID',
        description: 'Pengelolaan kependudukan dan layanan surat keterangan masyarakat secara tertib dan terukur.',
        href: '/layanan-mandiri',
        icon: FileText,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
    {
        title: 'Pasar UMKM',
        description: 'Katalog produk unggulan masyarakat desa dengan pemesanan langsung via WhatsApp pemilik usaha.',
        href: '/pasar-umkm',
        icon: Store,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
    {
        title: 'BUMDes',
        description: 'Etalase unit usaha dan produk unggulan yang dikelola oleh Badan Usaha Milik Desa.',
        href: '/bumdes',
        icon: Landmark,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
    {
        title: 'Koperasi Desa Merah Putih',
        description: 'Katalog resmi produk kebutuhan masyarakat yang dijual melalui Koperasi Desa Merah Putih.',
        href: '/kdmp',
        icon: ShoppingBag,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
    {
        title: 'Pengaduan Warga',
        description: 'Sampaikan aspirasi, keluhan infrastruktur, atau saran dan pantau tindak lanjut lewat kode tiket.',
        href: '/pengaduan',
        icon: MessageSquareWarning,
        status: 'Aktif',
        badgeVariant: 'success' as const,
    },
];

export default function Home({
    profile,
    stats,
    latestArticles,
    upcomingAgendas,
    officials,
    latestGallery,
    featuredProducts,
    heroSlides = [],
}: HomeProps) {
    const villageFull = `${profile.sebutan_desa} ${profile.nama_desa}`;
    const [activeSlide, setActiveSlide] = React.useState(0);
    const [paused, setPaused] = React.useState(false);

    React.useEffect(() => {
        if (heroSlides.length <= 1 || paused) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = window.setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % heroSlides.length);
        }, 3000);
        return () => window.clearInterval(timer);
    }, [heroSlides.length, paused]);

    const goPrev = () => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    const goNext = () => setActiveSlide((prev) => (prev + 1) % heroSlides.length);

    return (
        <PublicLayout>
            <Head title="" />

            {/* Hero */}
            <section className="border-b border-border bg-gradient-to-b from-blue-50/80 via-white to-background">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
                    <div className={cn(heroSlides.length > 0 ? 'grid gap-8 lg:grid-cols-12 lg:items-center' : 'max-w-3xl')}>
                        {heroSlides.length > 0 && (
                            <div
                                className="relative order-1 overflow-hidden rounded-2xl border border-border bg-slate-900 shadow-sm lg:order-2 lg:col-span-6"
                                role="region"
                                aria-roledescription="carousel"
                                aria-label={`Galeri lingkungan ${villageFull}`}
                                onMouseEnter={() => setPaused(true)}
                                onMouseLeave={() => setPaused(false)}
                                onFocus={() => setPaused(true)}
                                onBlur={() => setPaused(false)}
                            >
                                <div className="relative h-52 w-full overflow-hidden sm:h-64 lg:h-72">
                                    <div
                                        className="flex h-full transition-transform duration-700 ease-in-out motion-reduce:transition-none"
                                        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                                    >
                                        {heroSlides.map((slide, idx) => (
                                            <div key={idx} className="relative h-full w-full shrink-0">
                                                <img
                                                    src={slide.image_url}
                                                    alt={slide.title || `Suasana ${villageFull} ${idx + 1}`}
                                                    className="h-full w-full object-cover"
                                                />
                                                {(slide.title || slide.caption) && (
                                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4 pt-10 text-white">
                                                        {slide.title && (
                                                            <p className="font-heading text-sm font-bold sm:text-base">
                                                                {slide.title}
                                                            </p>
                                                        )}
                                                        {slide.caption && (
                                                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-100">
                                                                {slide.caption}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {heroSlides.length > 1 && (
                                    <>
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="outline"
                                            aria-label="Slide sebelumnya"
                                            onClick={goPrev}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border-white/40 bg-white/85 text-slate-900 hover:bg-white"
                                        >
                                            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                        </Button>
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="outline"
                                            aria-label="Slide berikutnya"
                                            onClick={goNext}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border-white/40 bg-white/85 text-slate-900 hover:bg-white"
                                        >
                                            <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                        </Button>
                                        <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
                                            {heroSlides.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    aria-label={`Pilih slide ${idx + 1}`}
                                                    aria-pressed={idx === activeSlide}
                                                    onClick={() => setActiveSlide(idx)}
                                                    className={cn(
                                                        'h-2.5 cursor-pointer rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
                                                        idx === activeSlide ? 'w-7 bg-white' : 'w-2.5 bg-white/60 hover:bg-white/85',
                                                    )}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        <div className={cn(heroSlides.length > 0 ? 'order-2 lg:order-1 lg:col-span-6' : '')}>
                            <h1 className={cn(
                                'font-heading font-bold tracking-tight text-foreground',
                                heroSlides.length > 0 ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl',
                            )}>
                                Transparansi Pemerintahan &amp; Penggerak Ekonomi {villageFull}
                            </h1>
                            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
                                {profile.tentang_desa ||
                                    `Platform terintegrasi Kecamatan ${profile.nama_kecamatan}, Kabupaten ${profile.nama_kabupaten}.`}
                            </p>
                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Button asChild size="lg">
                                    <Link href="/pengaduan">
                                        Sampaikan Pengaduan
                                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Link>
                                </Button>
                                <Button asChild size="lg" variant="outline">
                                    <Link href="/informasi-publik">Dokumen PPID</Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                        {[
                            { label: 'Penduduk Aktif', value: stats.residents, icon: UsersRound },
                            { label: 'Kartu Keluarga', value: stats.families, icon: Building2 },
                            { label: profile.sebutan_wilayah_dusun, value: stats.dusun, icon: MapPin },
                            { label: 'Berita Terbit', value: stats.articles, icon: Newspaper },
                        ].map((s) => {
                            const Icon = s.icon;
                            return (
                                <Card key={s.label}>
                                    <CardContent className="flex items-center justify-between gap-2 p-4 sm:p-5">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                                {s.label}
                                            </p>
                                            <p className="mt-1 font-heading text-2xl font-bold text-primary sm:text-3xl">
                                                {s.value}
                                            </p>
                                        </div>
                                        <div className="hidden h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary sm:flex">
                                            <Icon className="h-5 w-5" aria-hidden="true" />
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Layanan Utama */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Pilar Layanan Terintegrasi
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Akses informasi pemerintahan, keterbukaan dokumen, pengaduan warga, serta kanal ekonomi lokal desa.
                    </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {pillars.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <Link key={pillar.title} href={pillar.href} className="group focus-visible:outline-none">
                                <Card className="flex h-full flex-col transition-colors duration-150 group-hover:border-primary/40 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                                    <CardHeader>
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                                <Icon className="h-5 w-5" aria-hidden="true" />
                                            </div>
                                            <Badge variant={pillar.badgeVariant}>{pillar.status}</Badge>
                                        </div>
                                        <CardTitle className="group-hover:text-primary">{pillar.title}</CardTitle>
                                        <CardDescription className="leading-relaxed">{pillar.description}</CardDescription>
                                    </CardHeader>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Berita & Agenda */}
            {featuredProducts.length > 0 && (
                <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="font-heading text-2xl font-bold text-foreground">Produk Unggulan Desa</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Pilihan terbaik dari Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button asChild variant="outline" size="sm"><Link href="/pasar-umkm">Pasar UMKM</Link></Button>
                            <Button asChild variant="outline" size="sm"><Link href="/bumdes">BUMDes</Link></Button>
                            <Button asChild variant="outline" size="sm"><Link href="/kdmp">KDMP</Link></Button>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredProducts.map((product) => (
                            <ProductCard key={product.id} product={product} showChannelBadge />
                        ))}
                    </div>
                </section>
            )}

            <section className="border-t border-border bg-card">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
                    <div className="lg:col-span-2">
                        <div className="mb-6 flex items-end justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-2xl font-bold text-foreground">Berita Terbaru</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Kabar kegiatan &amp; pengumuman resmi desa.</p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/berita">Semua Berita</Link>
                            </Button>
                        </div>

                        {latestArticles.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                                Belum ada berita yang dipublikasikan.
                            </p>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {latestArticles.map((art) => (
                                    <Link key={art.id} href={`/berita/${art.slug}`} className="group">
                                        <Card className="flex h-full flex-col overflow-hidden transition-colors group-hover:border-primary/40">
                                            {art.cover_url ? (
                                                <img
                                                    src={art.cover_url}
                                                    alt={art.title}
                                                    className="aspect-[16/9] w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted text-muted-foreground">
                                                    <Newspaper className="h-8 w-8 opacity-40" aria-hidden="true" />
                                                </div>
                                            )}
                                            <CardHeader className="flex-1 p-4">
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    {art.category && <Badge variant="default">{art.category.name}</Badge>}
                                                    <span>{formatDateId(art.published_at)}</span>
                                                </div>
                                                <CardTitle className="mt-2 line-clamp-2 text-base group-hover:text-primary">
                                                    {art.title}
                                                </CardTitle>
                                                {art.excerpt && (
                                                    <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                                                        {art.excerpt}
                                                    </CardDescription>
                                                )}
                                            </CardHeader>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="mb-6 flex items-end justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-2xl font-bold text-foreground">Agenda Terdekat</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Jadwal kegiatan mendatang.</p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/agenda">Semua</Link>
                            </Button>
                        </div>

                        {upcomingAgendas.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                                Tidak ada agenda mendatang saat ini.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {upcomingAgendas.map((ag) => (
                                    <Card key={ag.id}>
                                        <CardContent className="space-y-1.5 p-4 sm:p-4 sm:pt-4">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                                                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>{formatDateId(ag.start_at, true)}</span>
                                            </div>
                                            <p className="font-heading text-sm font-semibold text-foreground">{ag.title}</p>
                                            {ag.location && (
                                                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                                    <span>{ag.location}</span>
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Aparatur Desa & Galeri */}
            <section className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
                {officials.length > 0 && (
                    <div>
                        <div className="mb-6 flex items-end justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-2xl font-bold text-foreground">Aparatur Pemerintah Desa</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Struktur pelaksana pemerintahan {villageFull}.</p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/pemerintahan">Lihat SOTK</Link>
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {officials.map((o) => (
                                <Card key={o.id} className="overflow-hidden text-center">
                                    {o.photo_url ? (
                                        <img src={o.photo_url} alt={o.name} className="aspect-[4/5] w-full object-cover object-top" />
                                    ) : (
                                        <div className="flex aspect-[4/5] w-full items-center justify-center bg-muted text-muted-foreground">
                                            <UsersRound className="h-12 w-12 opacity-40" aria-hidden="true" />
                                        </div>
                                    )}
                                    <CardContent className="p-4 sm:p-4 sm:pt-4">
                                        <p className="font-heading text-sm font-bold text-foreground">{o.name}</p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">{o.jabatan}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {latestGallery.length > 0 && (
                    <div>
                        <div className="mb-6 flex items-end justify-between gap-3">
                            <div>
                                <h2 className="font-heading text-2xl font-bold text-foreground">Dokumentasi Kegiatan</h2>
                                <p className="mt-1 text-sm text-muted-foreground">Potret kegiatan masyarakat &amp; pembangunan desa.</p>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/galeri">Lihat Galeri</Link>
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {latestGallery.map((g) => (
                                <Link key={g.id} href="/galeri" className="group overflow-hidden rounded-xl border border-border bg-card">
                                    <img
                                        src={g.image_url ?? ''}
                                        alt={g.title}
                                        className="aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                    />
                                    <div className="p-3">
                                        <p className="truncate text-sm font-medium text-foreground">{g.title}</p>
                                        <p className="truncate text-xs text-muted-foreground">{g.album}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
