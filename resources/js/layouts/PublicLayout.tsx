import { Link, usePage } from '@inertiajs/react';
import { Building2, LogIn, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

const navLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/profil', label: 'Profil' },
    { href: '/pemerintahan', label: 'SOTK' },
    { href: '/berita', label: 'Berita' },
    { href: '/informasi-publik', label: 'PPID' },
    { href: '/pengaduan', label: 'Pengaduan' },
    { href: '/pasar-umkm', label: 'Pasar UMKM' },
];

const footerLinks = [
    { href: '/profil', label: 'Profil Desa' },
    { href: '/pemerintahan', label: 'Pemerintahan & SOTK' },
    { href: '/berita', label: 'Berita & Pengumuman' },
    { href: '/agenda', label: 'Agenda Kegiatan' },
    { href: '/galeri', label: 'Galeri Foto' },
    { href: '/informasi-publik', label: 'Informasi Publik (PPID)' },
    { href: '/pengaduan', label: 'Pengaduan Warga' },
    { href: '/statistik', label: 'Statistik Demografi' },
    { href: '/apbdes', label: 'Transparansi APBDes' },
    { href: '/pembangunan', label: 'Pembangunan Desa' },
];

const economyLinks = [
    { href: '/pasar-umkm', label: 'Pasar UMKM' },
    { href: '/bumdes', label: 'BUMDes' },
    { href: '/kdmp', label: 'Koperasi Desa Merah Putih' },
    { href: '/layanan-mandiri', label: 'Layanan Mandiri Warga' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
    const { url, props } = usePage<SharedProps>();
    const { village, auth } = props;
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const villageFull = `${village.sebutan_desa} ${village.nama_desa}`;

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
            >
                Lewati ke konten utama
            </a>

            <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {village.logo_url ? (
                            <img
                                src={village.logo_url}
                                alt={`Logo ${villageFull}`}
                                className="h-10 w-10 shrink-0 rounded-lg border border-border bg-white object-contain p-0.5"
                            />
                        ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <Building2 className="h-5 w-5" aria-hidden="true" />
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="truncate font-heading text-sm font-bold leading-tight text-foreground sm:text-base">
                                {villageFull}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                Kec. {village.nama_kecamatan}, Kab. {village.nama_kabupaten}
                            </p>
                        </div>
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
                        {navLinks.map((item) => {
                            const active = item.href === '/' ? url === '/' : url.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                        active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        {auth.user ? (
                            <Button asChild size="sm" className="hidden sm:inline-flex">
                                <Link href={auth.user.dashboard_url}>Dashboard</Link>
                            </Button>
                        ) : (
                            <Button asChild size="sm" className="hidden sm:inline-flex">
                                <Link href="/login">
                                    <LogIn className="h-4 w-4" aria-hidden="true" />
                                    Masuk
                                </Link>
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="lg:hidden"
                            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={mobileOpen}
                            onClick={() => setMobileOpen((prev) => !prev)}
                        >
                            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="border-t border-border bg-card px-4 py-3 lg:hidden">
                        <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
                            {[...footerLinks, ...economyLinks].map((item) => {
                                const active = item.href === '/' ? url === '/' : url.startsWith(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                            active ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-muted',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <div className="mt-2 border-t border-border pt-2">
                                <Button asChild className="w-full">
                                    <Link
                                        href={auth.user ? auth.user.dashboard_url : '/login'}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {auth.user ? 'Buka Dashboard' : 'Masuk Sistem'}
                                    </Link>
                                </Button>
                            </div>
                        </nav>
                    </div>
                )}
            </header>

            <main id="main-content" className="flex-1">
                {children}
            </main>

            <footer className="border-t border-border bg-slate-900 text-slate-200">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <Building2 className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <h2 className="font-heading text-base font-bold text-white">{villageFull}</h2>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                            Kecamatan {village.nama_kecamatan}, Kabupaten {village.nama_kabupaten}, Provinsi {village.nama_provinsi}.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-white">
                            Pemerintahan
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm text-slate-300">
                            {footerLinks.map((item) => (
                                <li key={item.href}>
                                    <Link href={item.href} className="hover:text-white hover:underline">
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-white">
                            Ekonomi &amp; Layanan
                        </h3>
                        <ul className="mt-3 space-y-2 text-sm text-slate-300">
                            {economyLinks.map((item) => (
                                <li key={item.href}>
                                    <Link href={item.href} className="hover:text-white hover:underline">
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wide text-white">
                            Kontak Kantor Desa
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                            {village.alamat_kantor && (
                                <li className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                                    <span>{village.alamat_kantor}</span>
                                </li>
                            )}
                            {village.telepon_desa && (
                                <li className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                                    <span>{village.telepon_desa}</span>
                                </li>
                            )}
                            {village.email_desa && (
                                <li className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                                    <span>{village.email_desa}</span>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-400">
                    <p>&copy; {new Date().getFullYear()} Pemerintah {villageFull}. Hak cipta dilindungi.</p>
                    <p className="mt-1">
                        Developed by:{' '}
                        <a
                            href="https://adi-muhamad.my.id"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-slate-300 hover:text-white hover:underline"
                        >
                            adi-muhamad.my.id
                        </a>{' '}
                        | Untuk Indonesia Lebih Baik
                    </p>
                </div>
            </footer>
        </div>
    );
}
