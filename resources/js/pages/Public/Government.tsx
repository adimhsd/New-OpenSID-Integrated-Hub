import { Head, usePage} from '@inertiajs/react';
import { UsersRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { OfficialItem, SharedProps} from '@/types';

function OfficialGrid({ items }: { items: OfficialItem[] }) {
    if (items.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                Belum ada data yang ditampilkan.
            </p>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((o) => (
                <Card key={o.id} className="overflow-hidden text-center">
                    {o.photo_url ? (
                        <img src={o.photo_url} alt={o.name} className="aspect-[4/5] w-full object-cover" />
                    ) : (
                        <div className="flex aspect-[4/5] w-full items-center justify-center bg-muted text-muted-foreground">
                            <UsersRound className="h-14 w-14 opacity-40" aria-hidden="true" />
                        </div>
                    )}
                    <CardContent className="space-y-1 p-4">
                        <p className="font-heading text-base font-bold text-foreground">{o.name}</p>
                        <p className="text-sm font-medium text-primary">{o.jabatan}</p>
                        {(o.nip || o.niap) && (
                            <p className="text-xs text-muted-foreground">
                                {o.nip ? `NIP: ${o.nip}` : `NIAP: ${o.niap}`}
                            </p>
                        )}
                        {o.pendidikan && <p className="text-xs text-muted-foreground">Pendidikan: {o.pendidikan}</p>}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default function Government({
    pemerintahDesa,
    bpd,
    lpm,
}: {
    pemerintahDesa: OfficialItem[];
    bpd: OfficialItem[];
    lpm: OfficialItem[];
}) {
    const { village } = usePage<SharedProps>().props;
    return (
        <PublicLayout>
            <Head title={`Pemerintahan & SOTK — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">SOTK</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
                        Pemerintahan &amp; Lembaga Desa
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Susunan organisasi perangkat pemerintah desa, BPD, dan kelembagaan masyarakat.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
                <section className="space-y-5">
                    <h2 className="font-heading text-2xl font-bold text-foreground">Pemerintah Desa</h2>
                    <OfficialGrid items={pemerintahDesa} />
                </section>

                <section className="space-y-5">
                    <h2 className="font-heading text-2xl font-bold text-foreground">Badan Permusyawaratan Desa (BPD)</h2>
                    <OfficialGrid items={bpd} />
                </section>

                {lpm.length > 0 && (
                    <section className="space-y-5">
                        <h2 className="font-heading text-2xl font-bold text-foreground">Lembaga Pemberdayaan Masyarakat (LPM)</h2>
                        <OfficialGrid items={lpm} />
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
