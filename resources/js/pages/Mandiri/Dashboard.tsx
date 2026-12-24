import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Download, FilePlus2, KeyRound, LogOut, UserRound } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PublicLayout } from '@/layouts/PublicLayout';
import {
    formatDateId,
    type LetterStatus,
    type LetterTypeItem,
    type MandiriLetterItem,
    type MandiriResident,
    type SharedProps,
} from '@/types';

const STATUS_BADGE: Record<LetterStatus, 'warning' | 'default' | 'success' | 'destructive'> = {
    diajukan: 'warning',
    diverifikasi: 'default',
    selesai: 'success',
    ditolak: 'destructive',
};

export default function MandiriDashboard({
    resident,
    letters,
    letterTypes,
}: {
    resident: MandiriResident;
    letters: MandiriLetterItem[];
    letterTypes: Array<Pick<LetterTypeItem, 'id' | 'name' | 'extra_fields' | 'requirements'>>;
}) {
    const { flash, village } = usePage<SharedProps>().props;
    const [pinOpen, setPinOpen] = React.useState(false);

    const form = useForm({
        letter_type_id: letterTypes[0] ? String(letterTypes[0].id) : '',
        purpose: '',
        form_data: {} as Record<string, string>,
        attachments: [] as File[],
    });

    const pinForm = useForm({
        current_pin: '',
        pin: '',
        pin_confirmation: '',
    });

    const selectedType = letterTypes.find((t) => String(t.id) === form.data.letter_type_id) ?? null;
    const formErrors = form.errors as Record<string, string | undefined>;
    const attachmentError = Object.entries(formErrors).find(([k]) => k.startsWith('attachments'))?.[1];

    const submitLetter = (e: FormEvent) => {
        e.preventDefault();
        form.post('/layanan-mandiri/surat', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset('purpose', 'form_data', 'attachments');
            },
        });
    };

    const submitPin = (e: FormEvent) => {
        e.preventDefault();
        pinForm.put('/layanan-mandiri/pin', {
            preserveScroll: true,
            onSuccess: () => {
                pinForm.reset();
                setPinOpen(false);
            },
        });
    };

    return (
        <PublicLayout>
            <Head title={`Dashboard Layanan Mandiri — ${village.sebutan_desa} ${village.nama_desa}`} />

            <div className="border-b border-border bg-card">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8">
                    <div>
                        <Badge variant="default" className="mb-2">Layanan Mandiri Warga</Badge>
                        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">{resident.nama}</h1>
                        <p className="mt-1 font-mono text-sm text-muted-foreground">
                            NIK {resident.nik}{resident.wilayah ? ` · ${resident.wilayah}` : ''}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="outline" onClick={() => { pinForm.clearErrors(); setPinOpen(true); }}>
                            <KeyRound className="h-4 w-4" aria-hidden="true" />
                            Ganti PIN
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => router.post('/layanan-mandiri/keluar')}>
                            <LogOut className="h-4 w-4" aria-hidden="true" />
                            Keluar
                        </Button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {flash.success && <Alert variant="success" message={flash.success} />}
                {flash.error && <Alert variant="error" message={flash.error} />}

                <section aria-labelledby="ajukan-heading">
                    <Card>
                        <CardHeader>
                            <CardTitle id="ajukan-heading" className="flex items-center gap-2 text-lg">
                                <FilePlus2 className="h-5 w-5 text-primary" aria-hidden="true" />
                                Ajukan Surat Online
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {letterTypes.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Saat ini belum ada jenis surat yang dibuka untuk pengajuan mandiri.</p>
                            ) : (
                                <form onSubmit={submitLetter} className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="l_type" required>Jenis Surat</FieldLabel>
                                            <Select
                                                id="l_type"
                                                value={form.data.letter_type_id}
                                                onChange={(e) => form.setData({ ...form.data, letter_type_id: e.target.value, form_data: {} })}
                                            >
                                                {letterTypes.map((t) => (
                                                    <option key={t.id} value={t.id}>{t.name}</option>
                                                ))}
                                            </Select>
                                            <FieldError message={form.errors.letter_type_id} />
                                        </Field>

                                        <Field>
                                            <FieldLabel htmlFor="l_purpose" required>Keperluan</FieldLabel>
                                            <Input
                                                id="l_purpose"
                                                value={form.data.purpose}
                                                placeholder="Contoh: Persyaratan administrasi bank"
                                                onChange={(e) => form.setData('purpose', e.target.value)}
                                            />
                                            <FieldError message={form.errors.purpose} />
                                        </Field>
                                    </div>

                                    {selectedType?.requirements && (
                                        <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
                                            <p className="mb-1 font-medium text-foreground">Syarat yang perlu disiapkan:</p>
                                            <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
                                                {selectedType.requirements.split('\n').filter(Boolean).map((req, idx) => (
                                                    <li key={idx}>{req}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {selectedType?.extra_fields && selectedType.extra_fields.length > 0 && (
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {selectedType.extra_fields.map((field) => (
                                                <Field key={field.key}>
                                                    <FieldLabel htmlFor={`mf_${field.key}`} required={field.required}>{field.label}</FieldLabel>
                                                    <Input
                                                        id={`mf_${field.key}`}
                                                        value={form.data.form_data[field.key] ?? ''}
                                                        onChange={(e) =>
                                                            form.setData('form_data', {
                                                                ...form.data.form_data,
                                                                [field.key]: e.target.value,
                                                            })
                                                        }
                                                    />
                                                    <FieldError message={formErrors[`form_data.${field.key}`]} />
                                                </Field>
                                            ))}
                                        </div>
                                    )}

                                    <Field>
                                        <FieldLabel htmlFor="l_files">Unggah Berkas Syarat (opsional, maks. 3 berkas JPG/PNG/WEBP/PDF, 2 MB/berkas)</FieldLabel>
                                        <Input
                                            id="l_files"
                                            type="file"
                                            multiple
                                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                                            onChange={(e) => form.setData('attachments', Array.from(e.target.files ?? []))}
                                        />
                                        <FieldError message={attachmentError} />
                                    </Field>

                                    <div className="flex justify-end">
                                        <Button type="submit" disabled={form.processing}>
                                            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                                            Kirim Permohonan
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                </section>

                <section aria-labelledby="riwayat-heading" className="space-y-3">
                    <h2 id="riwayat-heading" className="font-heading text-xl font-bold text-foreground">Riwayat Permohonan Surat</h2>
                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Jenis &amp; Nomor</TableHead>
                                        <TableHead>Keperluan</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Dokumen</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {letters.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                                                Belum ada riwayat permohonan surat.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        letters.map((l) => (
                                            <TableRow key={l.id}>
                                                <TableCell>
                                                    <p className="font-medium text-foreground">{l.type?.name ?? '-'}</p>
                                                    <p className="font-mono text-xs text-muted-foreground">
                                                        {l.number ?? formatDateId(l.created_at)}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    <p className="text-sm">{l.purpose}</p>
                                                    {l.rejection_reason && (
                                                        <p className="mt-1 text-xs text-red-700">Alasan: {l.rejection_reason}</p>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={STATUS_BADGE[l.status]}>{l.status_label}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {l.status === 'selesai' ? (
                                                        <Button asChild size="sm" variant="outline">
                                                            <a href={`/layanan-mandiri/surat/${l.id}/unduh`}>
                                                                <Download className="h-4 w-4" aria-hidden="true" />
                                                                Unduh PDF
                                                            </a>
                                                        </Button>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">-</span>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </section>

                <section aria-labelledby="biodata-heading" className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle id="biodata-heading" className="flex items-center gap-2 text-lg">
                                <UserRound className="h-5 w-5 text-primary" aria-hidden="true" />
                                Biodata Penduduk
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div><dt className="text-xs text-muted-foreground">No. KK</dt><dd className="font-mono">{resident.no_kk || '-'}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Tempat, Tanggal Lahir</dt><dd>{resident.ttl}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Agama</dt><dd>{resident.agama}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Pekerjaan</dt><dd>{resident.pekerjaan}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Status Kawin</dt><dd>{resident.status_kawin}</dd></div>
                                <div><dt className="text-xs text-muted-foreground">Alamat</dt><dd>{resident.alamat || '-'}</dd></div>
                            </dl>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Anggota Kartu Keluarga</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nama</TableHead>
                                        <TableHead>Hubungan</TableHead>
                                        <TableHead className="text-right">Umur</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {!resident.family || resident.family.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="py-6 text-center text-muted-foreground">
                                                Data anggota KK belum tersedia.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        resident.family.map((m, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="font-medium">{m.nama}</TableCell>
                                                <TableCell className="text-xs">{m.shdk}</TableCell>
                                                <TableCell className="text-right tabular-nums">{m.umur ?? '-'} th</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </section>
            </div>

            <Dialog open={pinOpen} onOpenChange={setPinOpen}>
                <DialogContent title="Ganti PIN Layanan Mandiri">
                    <form onSubmit={submitPin} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="p_curr" required>PIN Lama</FieldLabel>
                            <Input
                                id="p_curr"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={pinForm.data.current_pin}
                                onChange={(e) => pinForm.setData('current_pin', e.target.value.replace(/\D/g, ''))}
                            />
                            <FieldError message={pinForm.errors.current_pin} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p_new" required>PIN Baru (6 digit)</FieldLabel>
                            <Input
                                id="p_new"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={pinForm.data.pin}
                                onChange={(e) => pinForm.setData('pin', e.target.value.replace(/\D/g, ''))}
                            />
                            <FieldError message={pinForm.errors.pin} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p_conf" required>Ulangi PIN Baru</FieldLabel>
                            <Input
                                id="p_conf"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={pinForm.data.pin_confirmation}
                                onChange={(e) => pinForm.setData('pin_confirmation', e.target.value.replace(/\D/g, ''))}
                            />
                            <FieldError message={pinForm.errors.pin_confirmation} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setPinOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={pinForm.processing}>Simpan PIN</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}
