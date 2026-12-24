import { Head, Link, usePage} from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatDateId, type VerifiedLetterPublic, type SharedProps} from '@/types';

export default function LetterVerify({ letter }: { letter: VerifiedLetterPublic | null }) {
    const { village } = usePage<SharedProps>().props;
    return (
        <PublicLayout>
            <Head title={`Verifikasi Surat — ${village.sebutan_desa} ${village.nama_desa}`} />

            <div className="mx-auto max-w-2xl space-y-6 px-4 py-14 sm:px-6">
                {letter ? (
                    <Card className="border-emerald-200">
                        <CardHeader className="items-center text-center">
                            <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                            </div>
                            <CardTitle className="text-2xl text-emerald-900">Surat Terverifikasi Asli</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Dokumen ini tercatat resmi di sistem pemerintah desa. Sebagian data pribadi disamarkan untuk perlindungan privasi.
                            </p>
                        </CardHeader>
                        <CardContent>
                            <dl className="divide-y divide-border text-sm">
                                <div className="flex flex-wrap justify-between gap-2 py-3">
                                    <dt className="text-muted-foreground">Nomor Surat</dt>
                                    <dd className="font-mono font-semibold text-foreground">{letter.number}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 py-3">
                                    <dt className="text-muted-foreground">Jenis Surat</dt>
                                    <dd className="font-medium text-foreground">{letter.type}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 py-3">
                                    <dt className="text-muted-foreground">Tanggal Terbit</dt>
                                    <dd className="text-foreground">{formatDateId(letter.issued_at)}</dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 py-3">
                                    <dt className="text-muted-foreground">Pemohon (Disamarkan)</dt>
                                    <dd className="text-right text-foreground">
                                        <span className="block font-medium">{letter.name}</span>
                                        <span className="font-mono text-xs text-muted-foreground">NIK {letter.nik}</span>
                                    </dd>
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 py-3">
                                    <dt className="text-muted-foreground">Penandatangan</dt>
                                    <dd className="text-right text-foreground">
                                        <span className="block font-medium">{letter.signer || '-'}</span>
                                        <span className="text-xs text-muted-foreground">{letter.signer_title}</span>
                                    </dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-red-200">
                        <CardHeader className="items-center text-center">
                            <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
                                <XCircle className="h-8 w-8" aria-hidden="true" />
                            </div>
                            <CardTitle className="text-2xl text-red-900">Surat Tidak Ditemukan</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Token verifikasi tidak valid atau dokumen belum diterbitkan secara resmi. Hubungi kantor desa jika Anda meragukan keaslian surat.
                            </p>
                        </CardHeader>
                    </Card>
                )}

                <div className="flex justify-center">
                    <Button asChild variant="outline">
                        <Link href="/">
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            Kembali ke Beranda
                        </Link>
                    </Button>
                </div>
            </div>
        </PublicLayout>
    );
}
