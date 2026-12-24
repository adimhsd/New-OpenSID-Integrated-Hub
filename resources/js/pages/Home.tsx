import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    FileText,
    Landmark,
    MapPin,
    Phone,
    ShoppingBag,
    Store,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { VillageProfile } from '@/types';

interface HomeProps {
    profile: VillageProfile;
    stats: {
        dusun: number;
        rw: number;
        rt: number;
    };
    dusuns: Array<{
        id: number;
        nama: string;
        kepala_dusun_nama: string | null;
        rws_count: number;
        rts_count: number;
    }>;
}

const pillars = [
    {
        title: 'Portal Pemerintahan Desa',
        description: 'Pusat informasi resmi, profil pemerintahan, transparansi anggaran, dan berita kegiatan desa.',
        href: '#profil-desa',
        icon: Building2,
        status: 'Aktif (M1)',
        badgeVariant: 'success' as const,
    },
    {
        title: 'Layanan Administrasi & SID',
        description: 'Pengelolaan kependudukan dan layanan surat keterangan masyarakat secara tertib dan terukur.',
        href: '/layanan-mandiri',
        icon: FileText,
        status: 'Tahap M4–M6',
        badgeVariant: 'secondary' as const,
    },
    {
        title: 'Pasar UMKM',
        description: 'Katalog produk unggulan masyarakat desa dengan pemesanan langsung via WhatsApp pemilik usaha.',
        href: '/pasar-umkm',
        icon: Store,
        status: 'Tahap M3',
        badgeVariant: 'default' as const,
    },
    {
        title: 'BUMDes',
        description: 'Etalase unit usaha dan produk unggulan yang dikelola oleh Badan Usaha Milik Desa.',
        href: '/bumdes',
        icon: Landmark,
        status: 'Tahap M3',
        badgeVariant: 'default' as const,
    },
    {
        title: 'Koperasi Desa Merah Putih',
        description: 'Katalog resmi produk kebutuhan masyarakat yang dijual melalui Koperasi Desa Merah Putih.',
        href: '/kdmp',
        icon: ShoppingBag,
        status: 'Tahap M3',
        badgeVariant: 'default' as const,
    },
];

export default function Home({ profile, stats, dusuns }: HomeProps) {
    const villageFull = `${profile.sebutan_desa} ${profile.nama_desa}`;
    const misiLines = (profile.misi ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

    return (
        <PublicLayout>
            <Head title={`${villageFull} — Portal Resmi Pemerintahan & Ekonomi Desa`} />

            {/* Hero */}
            <section className="border-b border-border bg-gradient-to-b from-blue-50/80 via-white to-background">
                <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                    <div className="max-w-3xl">
                        <Badge variant="default" className="mb-4">
                            Portal Resmi Pemerintah {villageFull}
                        </Badge>
                        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
                            Transparansi Pemerintahan &amp; Penggerak Ekonomi {villageFull}
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                            {profile.tentang_desa ||
                                `Platform terintegrasi Kecamatan ${profile.nama_kecamatan}, Kabupaten ${profile.nama_kabupaten} untuk informasi publik, pelayanan masyarakat, Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih.`}
                        </p>
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            <Button asChild size="lg">
                                <Link href="/pasar-umkm">
                                    Jelajahi Pasar UMKM
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline">
                                <Link href="/login">Masuk Panel Pengelola</Link>
                            </Button>
                        </div>
                    </div>

                    {/* Ringkasan Wilayah */}
                    <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Card>
                            <CardContent className="flex items-center justify-between p-5">
                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Jumlah {profile.sebutan_wilayah_dusun}
                                    </p>
                                    <p className="mt-1 font-heading text-3xl font-bold text-primary">
                                        {stats.dusun}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                    <MapPin className="h-5 w-5" aria-hidden="true" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="flex items-center justify-between p-5">
                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Jumlah RW
                                    </p>
                                    <p className="mt-1 font-heading text-3xl font-bold text-primary">
                                        {stats.rw}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                    <Building2 className="h-5 w-5" aria-hidden="true" />
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="flex items-center justify-between p-5">
                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        Jumlah RT
                                    </p>
                                    <p className="mt-1 font-heading text-3xl font-bold text-primary">
                                        {stats.rt}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                    <FileText className="h-5 w-5" aria-hidden="true" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* 5 Pilar Terintegrasi */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        5 Pilar Layanan Terintegrasi
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Dibangun bertahap (*feature-by-feature*) dalam satu sistem yang ringan dan mudah diakses melalui ponsel maupun komputer.
                    </p>
                </div>

                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                                        <CardDescription className="leading-relaxed">
                                            {pillar.description}
                                        </CardDescription>
                                    </CardHeader>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* Profil, Visi Misi & Wilayah */}
            <section id="profil-desa" className="border-t border-border bg-card">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
                    <div className="space-y-6">
                        <div>
                            <h2 className="font-heading text-2xl font-bold text-foreground">
                                Visi &amp; Misi {villageFull}
                            </h2>
                            {profile.nama_kepala_desa && (
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {profile.sebutan_kepala_desa}: <strong className="text-foreground">{profile.nama_kepala_desa}</strong>
                                </p>
                            )}
                        </div>

                        {profile.visi && (
                            <div className="rounded-xl border border-border bg-blue-50/60 p-5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Visi</p>
                                <p className="mt-2 text-sm leading-relaxed text-foreground sm:text-base">{profile.visi}</p>
                            </div>
                        )}

                        {misiLines.length > 0 && (
                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Misi</p>
                                <ul className="space-y-2 text-sm leading-relaxed text-foreground">
                                    {misiLines.map((line, i) => (
                                        <li key={i} className="rounded-lg border border-border bg-background px-4 py-2.5">
                                            {line}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="space-y-5">
                        <h2 className="font-heading text-2xl font-bold text-foreground">
                            Pembagian Wilayah Administratif
                        </h2>
                        <div className="space-y-3">
                            {dusuns.map((dusun) => (
                                <Card key={dusun.id}>
                                    <CardContent className="flex items-center justify-between gap-4 p-4">
                                        <div>
                                            <p className="font-heading font-semibold text-foreground">{dusun.nama}</p>
                                            <p className="text-xs text-muted-foreground">
                                                Kepala Dusun: {dusun.kepala_dusun_nama || '-'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary">{dusun.rws_count} RW</Badge>
                                            <Badge variant="default">{dusun.rts_count} RT</Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        {(profile.alamat_kantor || profile.whatsapp_desa) && (
                            <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                                {profile.alamat_kantor && (
                                    <p className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                        <span>{profile.alamat_kantor}</span>
                                    </p>
                                )}
                                {profile.whatsapp_desa && (
                                    <p className="mt-2 flex items-center gap-2">
                                        <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                        <span>WhatsApp Kantor Desa: {profile.whatsapp_desa}</span>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
