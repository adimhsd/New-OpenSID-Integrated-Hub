import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Construction, LogIn } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';

export default function ChannelPlaceholder({
    channel,
    description,
    milestone,
    manageUrl,
    manageLabel,
}: {
    channel: string;
    description: string;
    milestone: string;
    manageUrl: string | null;
    manageLabel: string | null;
}) {
    return (
        <PublicLayout>
            <Head title={`${channel} — Desa Babakanmulya`} />
            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
                <Card>
                    <CardHeader>
                        <div className="mb-3 flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                                <Construction className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <Badge variant="default">Dijadwalkan pada {milestone}</Badge>
                        </div>
                        <CardTitle className="text-2xl">{channel}</CardTitle>
                        <CardDescription className="text-base leading-relaxed">{description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-3">
                        <Button asChild variant="outline">
                            <Link href="/">
                                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                Kembali ke Beranda
                            </Link>
                        </Button>
                        {manageUrl && manageLabel && (
                            <Button asChild>
                                <Link href={manageUrl}>
                                    <LogIn className="h-4 w-4" aria-hidden="true" />
                                    {manageLabel}
                                </Link>
                            </Button>
                        )}
                    </CardContent>
                </Card>
            </div>
        </PublicLayout>
    );
}
