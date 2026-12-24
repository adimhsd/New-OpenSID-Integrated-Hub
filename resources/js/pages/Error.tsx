import { Head, Link, usePage } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, Home, LayoutDashboard, SearchX, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { SharedProps } from '@/types';

const ERROR_META: Record<
    number,
    { title: string; description: string; icon: typeof AlertTriangle; tone: string }
> = {
    403: {
        title: 'Akses Dibatasi',
        description: 'Maaf, halaman ini hanya dapat diakses oleh peran pengelola yang sesuai.',
        icon: ShieldAlert,
        tone: 'bg-amber-50 text-amber-700',
    },
    404: {
        title: 'Halaman Tidak Ditemukan',
        description: 'Halaman atau data yang Anda cari tidak tersedia atau telah dipindahkan.',
        icon: SearchX,
        tone: 'bg-accent text-primary',
    },
    503: {
        title: 'Layanan Sedang Pemeliharaan',
        description: 'Portal sedang dalam pemeliharaan singkat. Silakan coba beberapa saat lagi.',
        icon: AlertTriangle,
        tone: 'bg-amber-50 text-amber-700',
    },
};

const DEFAULT_META = {
    title: 'Terjadi Gangguan Sistem',
    description: 'Mohon maaf, terjadi kendala saat memproses permintaan Anda. Silakan coba lagi nanti.',
    icon: AlertTriangle,
    tone: 'bg-red-50 text-destructive',
};

export default function ErrorPage({ status }: { status: number }) {
    const { auth, village } = usePage<SharedProps>().props;
    const user = auth?.user ?? null;
    const meta = ERROR_META[status] ?? DEFAULT_META;
    const Icon = meta.icon;

    const content = (
        <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-14 sm:px-6">
            <Card className="w-full">
                <CardContent className="flex flex-col items-center space-y-5 p-8 text-center">
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${meta.tone}`}>
                        <Icon className="h-8 w-8" aria-hidden="true" />
                    </div>

                    <div className="space-y-2">
                        <Badge variant={status === 403 ? 'warning' : status === 404 ? 'default' : 'destructive'}>
                            Error {status}
                        </Badge>
                        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                            {meta.title}
                        </h1>
                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                            {meta.description}
                        </p>
                    </div>

                    {status === 403 && user && (
                        <p className="w-full rounded-lg border border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
                            Anda saat ini masuk sebagai{' '}
                            <strong className="text-foreground">{user.name}</strong> ({user.role_label}).
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                        {user && (
                            <Button asChild>
                                <Link href={user.dashboard_url}>
                                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                                    Ke Dashboard Saya
                                </Link>
                            </Button>
                        )}
                        <Button asChild variant={user ? 'outline' : 'default'}>
                            <Link href="/">
                                <Home className="h-4 w-4" aria-hidden="true" />
                                Kembali ke Beranda
                            </Link>
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => window.history.back()}>
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Halaman Sebelumnya
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );

    if (!village) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Head title={`${status} — ${meta.title}`} />
                {content}
            </div>
        );
    }

    return (
        <PublicLayout>
            <Head title={`${status} — ${meta.title}`} />
            {content}
        </PublicLayout>
    );
}
