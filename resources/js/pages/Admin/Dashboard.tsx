import { Head, Link, usePage } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    Circle,
    FileText,
    Map,
    MessageSquareWarning,
    Newspaper,
    Users,
    UsersRound,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { SharedProps } from '@/types';

interface DashboardProps {
    stats: {
        dusun: number;
        rw: number;
        rt: number;
        users: number;
        active_users: number;
        officials: number;
        articles: number;
        documents: number;
        pending_complaints: number;
        pending_umkm: number;
        pending_products: number;
        residents: number;
        families: number;
    };
    roleCounts: Array<{ role: string; label: string; count: number }>;
    checklist: Array<{ label: string; done: boolean }>;
}

const roadmap = [
    { code: 'M0', label: 'Reverse Engineering OpenSID & PRD', status: 'done' },
    { code: 'M1', label: 'Fondasi Laravel 13, RBAC, Identitas & Wilayah', status: 'done' },
    { code: 'M2', label: 'Portal Pemerintahan Desa & CMS Publik', status: 'done' },
    { code: 'M3', label: 'Katalog Pasar UMKM, BUMDes & KDMP (WA)', status: 'done' },
    { code: 'M4', label: 'Master Kependudukan & State Machine Mutasi', status: 'done' },
    { code: 'M5', label: 'Statistik, Transparansi APBDes, Pembangunan & Bantuan', status: 'next' },
    { code: 'M6', label: 'Layanan Surat PDF & Portal Layanan Mandiri', status: 'pending' },
    { code: 'M7', label: 'Testing & Validasi Kesetaraan OpenSID', status: 'pending' },
    { code: 'M8', label: 'Paket Produksi cPanel & Cloudflare', status: 'pending' },
];

export default function Dashboard({ stats, roleCounts, checklist }: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const isSuperAdmin = auth.user?.roles.includes('super_admin') ?? false;
    const completedChecklist = checklist.filter((c) => c.done).length;

    return (
        <DashboardLayout title="Ringkasan Dashboard">
            <Head title="Dashboard Admin" />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Wilayah</p>
                            <p className="mt-1 font-heading text-2xl font-bold text-primary">
                                {stats.dusun} <span className="text-sm font-normal text-muted-foreground">Dusun</span>
                            </p>
                            <p className="text-xs text-muted-foreground">{stats.rw} RW &middot; {stats.rt} RT</p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                            <Map className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Berita &amp; SOTK</p>
                            <p className="mt-1 font-heading text-2xl font-bold text-primary">
                                {stats.articles} <span className="text-sm font-normal text-muted-foreground">Berita</span>
                            </p>
                            <p className="text-xs text-muted-foreground">{stats.officials} Perangkat aktif</p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                            <Newspaper className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Dokumen PPID</p>
                            <p className="mt-1 font-heading text-2xl font-bold text-primary">{stats.documents}</p>
                            <p className="text-xs text-muted-foreground">Tersedia untuk publik</p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                            <FileText className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </CardContent>
                </Card>

                <Link href="/admin/pengaduan" className="group">
                    <Card className="h-full transition-colors group-hover:border-primary/40">
                        <CardContent className="flex items-center justify-between p-5">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Pengaduan Aktif</p>
                                <p className="mt-1 font-heading text-2xl font-bold text-amber-700">
                                    {stats.pending_complaints}
                                </p>
                                <p className="text-xs text-muted-foreground">Menunggu / diproses</p>
                            </div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Kesiapan Profil Desa</CardTitle>
                        <CardDescription>
                            {completedChecklist} dari {checklist.length} bagian dasar sudah terisi.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ul className="space-y-2.5">
                            {checklist.map((item) => (
                                <li
                                    key={item.label}
                                    className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5 text-sm"
                                >
                                    <span className="flex items-center gap-2.5">
                                        {item.done ? (
                                            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                                        ) : (
                                            <Circle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                        )}
                                        <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>
                                            {item.label}
                                        </span>
                                    </span>
                                    <Badge variant={item.done ? 'success' : 'secondary'}>
                                        {item.done ? 'Lengkap' : 'Perlu Dilengkapi'}
                                    </Badge>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <Button asChild size="sm">
                                <Link href="/admin/identitas-desa">
                                    <Building2 className="h-4 w-4" aria-hidden="true" />
                                    Identitas Desa
                                </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                                <Link href="/admin/perangkat-desa">
                                    <UsersRound className="h-4 w-4" aria-hidden="true" />
                                    Perangkat Desa
                                </Link>
                            </Button>
                            {isSuperAdmin && (
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/admin/pengguna">
                                        <Users className="h-4 w-4" aria-hidden="true" />
                                        Pengguna ({stats.active_users})
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Distribusi Pengguna per Peran</CardTitle>
                        <CardDescription>Total {stats.users} akun terdaftar ({stats.active_users} aktif).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        {roleCounts.map((item) => (
                            <div
                                key={item.role}
                                className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5 text-sm"
                            >
                                <span className="font-medium text-foreground">{item.label}</span>
                                <Badge variant="default">{item.count} akun</Badge>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Progres Roadmap Feature-by-Feature</CardTitle>
                    <CardDescription>Status implementasi modul pada proyek desa-babakanmulya.id.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {roadmap.map((step) => (
                            <div key={step.code} className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm">
                                <Badge
                                    variant={
                                        step.status === 'done'
                                            ? 'success'
                                            : step.status === 'next'
                                              ? 'default'
                                              : 'secondary'
                                    }
                                >
                                    {step.code}
                                </Badge>
                                <span className="text-foreground">{step.label}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </DashboardLayout>
    );
}
