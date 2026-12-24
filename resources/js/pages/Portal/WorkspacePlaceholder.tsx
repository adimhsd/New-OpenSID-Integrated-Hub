import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export default function WorkspacePlaceholder({
    title,
    subtitle,
    publicUrl,
    milestone,
}: {
    title: string;
    subtitle: string;
    publicUrl: string;
    milestone: string;
}) {
    return (
        <DashboardLayout title={title}>
            <Head title={title} />
            <Card className="max-w-3xl">
                <CardHeader>
                    <div className="mb-2 flex items-center gap-2">
                        <Badge variant="success">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Otorisasi Peran Aktif
                        </Badge>
                        <Badge variant="default">Fitur Penuh: {milestone}</Badge>
                    </div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription className="leading-relaxed">{subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                    <Button asChild variant="outline">
                        <Link href={publicUrl}>
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            Lihat Halaman Publik
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href="/akun">Pengaturan Akun</Link>
                    </Button>
                </CardContent>
            </Card>
        </DashboardLayout>
    );
}
