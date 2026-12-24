import { Head } from '@inertiajs/react';
import { ExternalLink, Globe, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { GoogleMapPayload, VillageProfile } from '@/types';

export default function Profile({
    profile,
    headOfficial,
    officeMap,
    stats,
    dusuns,
}: {
    profile: VillageProfile;
    headOfficial?: { id: number; name: string; jabatan: string; nip: string | null; photo_url: string | null } | null;
    officeMap?: GoogleMapPayload;
    stats: { dusun: number; rw: number; rt: number };
    dusuns: Array<{ id: number; nama: string; kepala_dusun_nama: string | null; rws_count: number; rts_count: number }>;
}) {
    const villageFull = `${profile.sebutan_desa} ${profile.nama_desa}`;
    const misiLines = (profile.misi ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

    return (
        <PublicLayout>
            <Head title={`Profil ${villageFull}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Profil Resmi</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">{villageFull}</h1>
                    <p className="mt-2 text-muted-foreground">
                        Kecamatan {profile.nama_kecamatan}, Kabupaten {profile.nama_kabupaten}, Provinsi {profile.nama_provinsi}
                        {profile.kode_pos ? ` ${profile.kode_pos}` : ''}
                    </p>
                </div>
            </div>

            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
                <div className="space-y-6 lg:col-span-2">
                    {profile.tentang_desa && (
                        <Card>
                            <CardHeader><CardTitle>Tentang {villageFull}</CardTitle></CardHeader>
                            <CardContent>
                                <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-foreground sm:text-base">
                                    {profile.tentang_desa}
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {(profile.visi || misiLines.length > 0) && (
                        <Card>
                            <CardHeader><CardTitle>Visi &amp; Misi</CardTitle></CardHeader>
                            <CardContent className="space-y-5">
                                {profile.visi && (
                                    <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Visi</p>
                                        <p className="mt-1.5 text-sm leading-relaxed text-foreground sm:text-base">{profile.visi}</p>
                                    </div>
                                )}
                                {misiLines.length > 0 && (
                                    <div>
                                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Misi</p>
                                        <ul className="space-y-2 text-sm leading-relaxed text-foreground">
                                            {misiLines.map((m, i) => (
                                                <li key={i} className="rounded-lg border border-border bg-background px-4 py-2.5">{m}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Pembagian Wilayah ({stats.dusun} Dusun, {stats.rw} RW, {stats.rt} RT)</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {dusuns.map((d) => (
                                <div key={d.id} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                                    <div>
                                        <p className="font-heading font-semibold text-foreground">{d.nama}</p>
                                        <p className="text-xs text-muted-foreground">Kepala Dusun: {d.kepala_dusun_nama || '-'}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Badge variant="secondary">{d.rws_count} RW</Badge>
                                        <Badge variant="default">{d.rts_count} RT</Badge>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Identitas &amp; Pimpinan</CardTitle></CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex flex-col items-center rounded-xl border border-border bg-muted/40 p-4 text-center">
                                {headOfficial?.photo_url ? (
                                    <img
                                        src={headOfficial.photo_url}
                                        alt={`Foto ${profile.sebutan_kepala_desa} ${profile.nama_kepala_desa || headOfficial.name}`}
                                        className="aspect-[4/5] w-36 rounded-xl border border-border bg-white object-cover object-top shadow-xs"
                                    />
                                ) : (
                                    <div className="flex aspect-[4/5] w-36 items-center justify-center rounded-xl border border-border bg-accent text-primary">
                                        <UserRound className="h-12 w-12 opacity-60" aria-hidden="true" />
                                    </div>
                                )}
                                <p className="mt-3 text-xs font-medium text-muted-foreground">{profile.sebutan_kepala_desa}</p>
                                <p className="mt-0.5 font-heading text-base font-bold text-foreground">
                                    {profile.nama_kepala_desa || headOfficial?.name || '-'}
                                </p>
                                {(profile.nip_kepala_desa || headOfficial?.nip) && (
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        NIP. {profile.nip_kepala_desa || headOfficial?.nip}
                                    </p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Kode Desa (Kemendagri)</p>
                                <p className="font-medium text-foreground">{profile.kode_desa || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Kecamatan</p>
                                <p className="font-medium text-foreground">{profile.nama_kecamatan}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Kabupaten / Provinsi</p>
                                <p className="font-medium text-foreground">{profile.nama_kabupaten}, {profile.nama_provinsi}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Kontak Kantor Desa</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm text-muted-foreground">
                            {profile.alamat_kantor && (
                                <p className="flex items-start gap-2.5">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                    <span className="text-foreground">{profile.alamat_kantor}</span>
                                </p>
                            )}
                            {profile.telepon_desa && (
                                <p className="flex items-center gap-2.5">
                                    <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                    <span className="text-foreground">{profile.telepon_desa}</span>
                                </p>
                            )}
                            {profile.email_desa && (
                                <p className="flex items-center gap-2.5">
                                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                    <span className="text-foreground">{profile.email_desa}</span>
                                </p>
                            )}
                            {profile.website_desa && (
                                <p className="flex items-center gap-2.5">
                                    <Globe className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                    <span className="truncate text-foreground">{profile.website_desa}</span>
                                </p>
                            )}
                            {officeMap?.embed_url && (
                                <div className="space-y-2.5 pt-2">
                                    <iframe
                                        title={`Peta lokasi kantor ${villageFull}`}
                                        src={officeMap.embed_url}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        className="h-52 w-full rounded-lg border border-border bg-muted"
                                    />
                                    {officeMap.latitude != null && officeMap.longitude != null && (
                                        <p className="font-mono text-[11px] text-muted-foreground">
                                            Koordinat: {officeMap.latitude}, {officeMap.longitude}
                                        </p>
                                    )}
                                </div>
                            )}
                            {officeMap?.open_url && (
                                <Button asChild variant="outline" size="sm" className="w-full">
                                    <a href={officeMap.open_url} target="_blank" rel="noreferrer">
                                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                        Buka di Google Maps
                                    </a>
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PublicLayout>
    );
}
