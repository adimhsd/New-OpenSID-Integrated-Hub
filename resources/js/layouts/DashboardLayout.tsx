import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    Building2,
    CalendarDays,
    CheckSquare,
    ExternalLink,
    Files,
    FileText,
    HandHeart,
    HardHat,
    Home as HomeIcon,
    IdCard,
    Images,
    Landmark,
    LayoutDashboard,
    LogOut,
    Map,
    Menu,
    MessageSquareWarning,
    Newspaper,
    PackageCheck,
    Settings,
    ShoppingBag,
    Store,
    Tag,
    UserCog,
    Users,
    UsersRound,
    Wallet,
    X,
} from 'lucide-react';
import * as React from 'react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SharedProps } from '@/types';

interface NavGroup {
    heading: string;
    items: Array<{
        label: string;
        href: string;
        icon: React.ElementType;
        show: boolean;
    }>;
}

export function DashboardLayout({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    const { url, props } = usePage<SharedProps>();
    const { auth, village, flash } = props;
    const [sidebarOpen, setSidebarOpen] = React.useState(false);

    const user = auth.user;
    const roles = user?.roles ?? [];
    const isSuperAdmin = roles.includes('super_admin');
    const isVillageAdmin = roles.includes('village_admin') || isSuperAdmin;
    const canUmkm = roles.includes('umkm_owner') || isSuperAdmin;
    const canBumdes = roles.includes('bumdes_manager') || isSuperAdmin;
    const canKdmp = roles.includes('kdmp_manager') || isSuperAdmin;

    const groups: NavGroup[] = [
        {
            heading: 'Pemerintahan',
            items: [
                { label: 'Ringkasan', href: '/admin', icon: LayoutDashboard, show: isVillageAdmin },
                { label: 'Identitas Desa', href: '/admin/identitas-desa', icon: Building2, show: isVillageAdmin },
                { label: 'Wilayah (Dusun/RW/RT)', href: '/admin/wilayah', icon: Map, show: isVillageAdmin },
                { label: 'Perangkat Desa', href: '/admin/perangkat-desa', icon: UsersRound, show: isVillageAdmin },
            ],
        },
        {
            heading: 'Kependudukan (SID)',
            items: [
                { label: 'Data Penduduk', href: '/admin/kependudukan/penduduk', icon: IdCard, show: isVillageAdmin },
                { label: 'Kartu Keluarga (KK)', href: '/admin/kependudukan/keluarga', icon: Users, show: isVillageAdmin },
                { label: 'Rumah Tangga (RTM)', href: '/admin/kependudukan/rumah-tangga', icon: HomeIcon, show: isVillageAdmin },
                { label: 'Kelompok Warga', href: '/admin/kependudukan/kelompok', icon: UsersRound, show: isVillageAdmin },
                { label: 'Mutasi & Peristiwa', href: '/admin/kependudukan/mutasi', icon: Activity, show: isVillageAdmin },
            ],
        },
        {
            heading: 'Statistik & Transparansi',
            items: [
                { label: 'Statistik Publik', href: '/statistik', icon: BarChart3, show: isVillageAdmin },
                { label: 'APBDes', href: '/admin/apbdes', icon: Wallet, show: isVillageAdmin },
                { label: 'Pembangunan', href: '/admin/pembangunan', icon: HardHat, show: isVillageAdmin },
                { label: 'Bantuan Sosial', href: '/admin/bantuan', icon: HandHeart, show: isVillageAdmin },
            ],
        },
        {
            heading: 'Layanan Surat',
            items: [
                { label: 'Permohonan & Arsip', href: '/admin/layanan-surat', icon: FileText, show: isVillageAdmin },
                { label: 'Format Surat', href: '/admin/layanan-surat/format', icon: Files, show: isVillageAdmin },
            ],
        },
        {
            heading: 'Portal & CMS Publik',
            items: [
                { label: 'Berita & Artikel', href: '/admin/berita', icon: Newspaper, show: isVillageAdmin },
                { label: 'Agenda Kegiatan', href: '/admin/agenda', icon: CalendarDays, show: isVillageAdmin },
                { label: 'Galeri Foto', href: '/admin/galeri', icon: Images, show: isVillageAdmin },
                { label: 'Dokumen PPID', href: '/admin/dokumen', icon: FileText, show: isVillageAdmin },
                { label: 'Pengaduan Warga', href: '/admin/pengaduan', icon: MessageSquareWarning, show: isVillageAdmin },
            ],
        },
        {
            heading: 'Ekonomi Desa',
            items: [
                { label: 'Verifikasi Usaha', href: '/admin/ekonomi/usaha', icon: CheckSquare, show: isVillageAdmin },
                { label: 'Moderasi Produk', href: '/admin/ekonomi/produk', icon: PackageCheck, show: isVillageAdmin },
                { label: 'Kategori Produk', href: '/admin/ekonomi/kategori', icon: Tag, show: isVillageAdmin },
                { label: 'Kelola Pasar UMKM', href: '/pasar-umkm/kelola', icon: Store, show: canUmkm },
                { label: 'Kelola BUMDes', href: '/bumdes/kelola', icon: Landmark, show: canBumdes },
                { label: 'Kelola KDMP', href: '/kdmp/kelola', icon: ShoppingBag, show: canKdmp },
            ],
        },
        {
            heading: 'Sistem',
            items: [
                { label: 'Manajemen Pengguna', href: '/admin/pengguna', icon: Users, show: isSuperAdmin },
                { label: 'Profil Akun', href: '/akun', icon: UserCog, show: true },
            ],
        },
    ]
        .map((g) => ({ ...g, items: g.items.filter((i) => i.show) }))
        .filter((g) => g.items.length > 0);

    const handleLogout = () => {
        router.post('/logout');
    };

    const SidebarNav = () => (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-3 border-b border-border px-4">
                <img
                    src="/icons/icon-192.png"
                    alt="Logo OpenSID Integrated Hub"
                    className="h-9 w-9 shrink-0 rounded-lg border border-border bg-white object-contain p-0.5"
                />
                <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                        {village.sebutan_desa} {village.nama_desa}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">Panel Pengelolaan</p>
                </div>
            </div>

            <nav aria-label="Menu dashboard" className="flex-1 space-y-5 overflow-y-auto p-3">
                {groups.map((group) => (
                    <div key={group.heading} className="space-y-1">
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {group.heading}
                        </p>
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = item.href === '/admin' ? url === '/admin' : url.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={cn(
                                        'flex min-h-[42px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                        active
                                            ? 'bg-accent text-accent-foreground'
                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="space-y-1.5 border-t border-border p-3">
                <Link
                    href="/"
                    className="flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Lihat Website Desa
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-destructive hover:bg-red-50"
                >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Keluar
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
                <div className="sticky top-0 h-screen">
                    <SidebarNav />
                </div>
            </aside>

            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-950/50"
                        onClick={() => setSidebarOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-card shadow-xl">
                        <button
                            type="button"
                            aria-label="Tutup menu"
                            onClick={() => setSidebarOpen(false)}
                            className="absolute right-3 top-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <SidebarNav />
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-sm sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="lg:hidden"
                            aria-label="Buka menu navigasi"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-5 w-5" />
                        </Button>
                        <h1 className="truncate font-heading text-base font-bold text-foreground sm:text-lg">
                            {title}
                        </h1>
                    </div>

                    {user && (
                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-medium leading-tight text-foreground">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.role_label}</p>
                            </div>
                            <Badge variant="default" className="sm:hidden">
                                <Settings className="h-3 w-3" aria-hidden="true" />
                                {user.role_label}
                            </Badge>
                        </div>
                    )}
                </header>

                <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="space-y-4">
                        <Alert variant="success" message={flash.success} />
                        <Alert variant="error" message={flash.error} />
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
