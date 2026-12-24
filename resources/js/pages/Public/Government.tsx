import { Head, usePage } from '@inertiajs/react';
import { UsersRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { OfficialItem, SharedProps } from '@/types';

function PortraitCard({
    official,
    featured = false,
}: {
    official: OfficialItem;
    featured?: boolean;
}) {
    return (
        <Card
            className={
                featured
                    ? 'w-full max-w-[260px] overflow-hidden border-t-4 border-t-primary text-center shadow-sm'
                    : 'w-full overflow-hidden border-t-2 border-t-primary/60 text-center sm:w-52'
            }
        >
            {official.photo_url ? (
                <img
                    src={official.photo_url}
                    alt={official.name}
                    className="aspect-[4/5] w-full object-cover object-top"
                />
            ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center bg-muted text-muted-foreground">
                    <UsersRound className="h-14 w-14 opacity-40" aria-hidden="true" />
                </div>
            )}
            <CardContent className="space-y-1.5 p-4">
                <Badge variant={featured ? 'default' : 'secondary'} className="max-w-full whitespace-normal text-center">
                    {official.jabatan}
                </Badge>
                <p className="font-heading text-base font-bold leading-snug text-foreground">{official.name}</p>
                {(official.nip || official.niap) && (
                    <p className="text-xs text-muted-foreground">
                        {official.nip ? `NIP: ${official.nip}` : `NIAP: ${official.niap}`}
                    </p>
                )}
                {official.pendidikan && (
                    <p className="text-xs text-muted-foreground">Pendidikan: {official.pendidikan}</p>
                )}
            </CardContent>
        </Card>
    );
}

function InstitutionColumn({
    title,
    subtitle,
    items,
}: {
    title: string;
    subtitle: string;
    items: OfficialItem[];
}) {
    return (
        <Card className="flex flex-col border-t-2 border-t-primary/40">
            <CardHeader className="space-y-1 pb-3">
                <div className="flex items-start justify-between gap-2">
                    <CardTitle className="font-heading text-base font-bold text-foreground">{title}</CardTitle>
                    <Badge variant="secondary" className="shrink-0">
                        {items.length}
                    </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{subtitle}</p>
            </CardHeader>
            <CardContent className="flex-1 pt-0">
                {items.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                        Belum ada data pengurus.
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {items.map((o) => (
                            <li
                                key={o.id}
                                className="flex items-center gap-3 rounded-md border border-border/60 bg-muted/30 p-2.5"
                            >
                                {o.photo_url ? (
                                    <img
                                        src={o.photo_url}
                                        alt={o.name}
                                        className="h-12 w-12 shrink-0 rounded-full border border-border object-cover object-top"
                                    />
                                ) : (
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                        <UsersRound className="h-5 w-5 opacity-60" aria-hidden="true" />
                                    </div>
                                )}
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-foreground">{o.name}</p>
                                    <p className="truncate text-xs font-medium text-primary">{o.jabatan}</p>
                                    {o.pendidikan && (
                                        <p className="truncate text-[11px] text-muted-foreground">{o.pendidikan}</p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}

export default function Government({
    pemerintahDesa,
    bpd,
    lpm,
    karangTaruna = [],
    pkk = [],
}: {
    pemerintahDesa: OfficialItem[];
    bpd: OfficialItem[];
    lpm: OfficialItem[];
    karangTaruna?: OfficialItem[];
    pkk?: OfficialItem[];
}) {
    const { village } = usePage<SharedProps>().props;

    const headOfficial =
        pemerintahDesa.find((o) => o.signing_role === 'kades') ??
        pemerintahDesa.find((o) => /kepala desa|lurah/i.test(o.jabatan)) ??
        null;
    const staffOfficials = headOfficial
        ? pemerintahDesa.filter((o) => o.id !== headOfficial.id)
        : pemerintahDesa;

    const institutions = [
        { key: 'bpd', title: 'BPD', subtitle: 'Badan Permusyawaratan Desa', items: bpd },
        { key: 'lpm', title: 'LPM', subtitle: 'Lembaga Pemberdayaan Masyarakat', items: lpm },
        { key: 'karang_taruna', title: 'Karang Taruna', subtitle: 'Organisasi Kepemudaan Desa', items: karangTaruna },
        { key: 'pkk', title: 'PKK', subtitle: 'Pemberdayaan Kesejahteraan Keluarga', items: pkk },
    ];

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
                        Bagan struktur organisasi {village.sebutan_desa} {village.nama_desa}, perangkat desa, dan kelembagaan masyarakat.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {/* Baris 1: Pimpinan Tertinggi (Kepala Desa) */}
                <section aria-label="Pimpinan Desa" className="flex flex-col items-center">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Pimpinan Pemerintahan {village.sebutan_desa}
                    </p>
                    {headOfficial ? (
                        <PortraitCard official={headOfficial} featured />
                    ) : (
                        <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                            Belum ada data {village.sebutan_kepala_desa}.
                        </p>
                    )}
                </section>

                {/* Penghubung Vertikal */}
                {headOfficial && staffOfficials.length > 0 && (
                    <div className="mx-auto h-8 w-0.5 bg-border" aria-hidden="true" />
                )}

                {/* Baris 2: Perangkat Pemerintah Desa (Sekdes, Kasi, Kaur, Kadus) */}
                {staffOfficials.length > 0 && (
                    <section aria-label="Perangkat Pemerintah Desa" className="flex flex-col items-center">
                        <div className="hidden h-0.5 w-3/4 max-w-4xl bg-border md:block" aria-hidden="true" />
                        <div className="mt-4 mb-5 text-center md:mt-5">
                            <h2 className="font-heading text-lg font-bold text-foreground">
                                Perangkat Pemerintah Desa — Kasi, Kaur &amp; Kepala Dusun
                            </h2>
                        </div>
                        <div className="flex w-full flex-wrap justify-center gap-4">
                            {staffOfficials.map((o) => (
                                <PortraitCard key={o.id} official={o} />
                            ))}
                        </div>
                    </section>
                )}

                {/* Pembatas Garis Koordinasi */}
                <div className="my-12 border-t-2 border-dashed border-border" aria-hidden="true" />

                {/* Baris 3: Lembaga Mitra & Kemasyarakatan */}
                <section aria-label="Lembaga Desa" className="space-y-6">
                    <div className="text-center">
                        <h2 className="font-heading text-2xl font-bold text-foreground">
                            Kelembagaan Mitra &amp; Kemasyarakatan
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            BPD, LPM, Karang Taruna, dan PKK yang bersinergi bersama Pemerintah {village.sebutan_desa}.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {institutions.map((inst) => (
                            <InstitutionColumn
                                key={inst.key}
                                title={inst.title}
                                subtitle={inst.subtitle}
                                items={inst.items}
                            />
                        ))}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
