import { Head, usePage} from '@inertiajs/react';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatDateId, type AgendaItem, type SharedProps} from '@/types';

function AgendaList({ items, upcoming }: { items: AgendaItem[]; upcoming: boolean }) {
    if (items.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                {upcoming ? 'Belum ada agenda kegiatan mendatang.' : 'Belum ada riwayat agenda sebelumnya.'}
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {items.map((ag) => (
                <Card key={ag.id}>
                    <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant={upcoming ? 'default' : 'secondary'}>
                                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                                    {formatDateId(ag.start_at, true)}
                                    {ag.end_at ? ` – ${formatDateId(ag.end_at, true)}` : ''}
                                </Badge>
                            </div>
                            <h3 className="font-heading text-lg font-bold text-foreground">{ag.title}</h3>
                            {ag.description && (
                                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                                    {ag.description}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-4 pt-1 text-xs text-muted-foreground">
                                {ag.location && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                        {ag.location}
                                    </span>
                                )}
                                {ag.organizer && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                        {ag.organizer}
                                    </span>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default function Agendas({
    upcoming,
    past,
}: {
    upcoming: AgendaItem[];
    past: AgendaItem[];
}) {
    const { village } = usePage<SharedProps>().props;
    return (
        <PublicLayout>
            <Head title={`Agenda Kegiatan — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Jadwal Resmi</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Agenda Kegiatan Desa</h1>
                    <p className="mt-2 text-muted-foreground">Jadwal musyawarah, pelayanan, kerja bakti, dan kegiatan masyarakat.</p>
                </div>
            </div>

            <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
                <section className="space-y-4">
                    <h2 className="font-heading text-2xl font-bold text-foreground">Agenda Mendatang</h2>
                    <AgendaList items={upcoming} upcoming />
                </section>

                <section className="space-y-4">
                    <h2 className="font-heading text-2xl font-bold text-foreground">Riwayat Kegiatan</h2>
                    <AgendaList items={past} upcoming={false} />
                </section>
            </div>
        </PublicLayout>
    );
}
