import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    ExternalLink,
    FileCheck2,
    FileText,
    Files,
    KeyRound,
    Paperclip,
    Plus,
    Trash2,
    XCircle,
} from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { cn } from '@/lib/utils';
import {
    formatDateId,
    type AdminLetterItem,
    type LetterSignerOption,
    type LetterStatus,
    type LetterTypeItem,
    type Paginated,
} from '@/types';

const STATUS_BADGE: Record<LetterStatus, 'warning' | 'default' | 'success' | 'destructive'> = {
    diajukan: 'warning',
    diverifikasi: 'default',
    selesai: 'success',
    ditolak: 'destructive',
};

const SIGNING_MODE_LABEL: Record<LetterSignerOption['signing_role'], string> = {
    kades: 'Kepala Desa langsung',
    sekdes_an: 'a.n. Kepala Desa',
    ub: 'u.b. melalui Sekdes',
};

export default function LettersIndex({
    letters,
    status,
    statuses,
    counts,
    letterTypes,
    signers,
}: {
    letters: Paginated<AdminLetterItem>;
    status: string | null;
    statuses: Record<LetterStatus, string>;
    counts: Record<string, number>;
    letterTypes: Array<Pick<LetterTypeItem, 'id' | 'name' | 'extra_fields'>>;
    signers: LetterSignerOption[];
}) {
    const [createOpen, setCreateOpen] = React.useState(false);
    const [pinOpen, setPinOpen] = React.useState(false);
    const [issueTarget, setIssueTarget] = React.useState<AdminLetterItem | null>(null);
    const [rejectTarget, setRejectTarget] = React.useState<AdminLetterItem | null>(null);

    const createForm = useForm({
        letter_type_id: letterTypes[0] ? String(letterTypes[0].id) : '',
        nik: '',
        purpose: '',
        form_data: {} as Record<string, string>,
    });

    const pinForm = useForm({ nik: '' });
    const issueForm = useForm({ signer_official_id: signers[0] ? String(signers[0].id) : '' });
    const rejectForm = useForm({ rejection_reason: '' });

    const selectedType = letterTypes.find((t) => String(t.id) === createForm.data.letter_type_id) ?? null;
    const totalCount = Object.values(counts).reduce((sum, n) => sum + Number(n), 0);
    const createErrors = createForm.errors as Record<string, string | undefined>;

    const openCreate = () => {
        createForm.clearErrors();
        createForm.setData({
            letter_type_id: letterTypes[0] ? String(letterTypes[0].id) : '',
            nik: '',
            purpose: '',
            form_data: {},
        });
        setCreateOpen(true);
    };

    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/layanan-surat', {
            preserveScroll: true,
            onSuccess: () => setCreateOpen(false),
        });
    };

    const submitPin = (e: FormEvent) => {
        e.preventDefault();
        pinForm.post('/admin/layanan-surat/pin', {
            preserveScroll: true,
            onSuccess: () => {
                pinForm.reset();
                setPinOpen(false);
            },
        });
    };

    const openIssue = (item: AdminLetterItem) => {
        issueForm.clearErrors();
        issueForm.setData('signer_official_id', signers[0] ? String(signers[0].id) : '');
        setIssueTarget(item);
    };

    const submitIssue = (e: FormEvent) => {
        e.preventDefault();
        if (!issueTarget) return;
        issueForm.post(`/admin/layanan-surat/${issueTarget.id}/terbitkan`, {
            preserveScroll: true,
            onSuccess: () => setIssueTarget(null),
        });
    };

    const openReject = (item: AdminLetterItem) => {
        rejectForm.clearErrors();
        rejectForm.setData('rejection_reason', '');
        setRejectTarget(item);
    };

    const submitReject = (e: FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) return;
        rejectForm.post(`/admin/layanan-surat/${rejectTarget.id}/tolak`, {
            preserveScroll: true,
            onSuccess: () => setRejectTarget(null),
        });
    };

    const handleVerify = (item: AdminLetterItem) => {
        router.post(`/admin/layanan-surat/${item.id}/verifikasi`, {}, { preserveScroll: true });
    };

    const handleDelete = (item: AdminLetterItem) => {
        if (window.confirm(`Hapus permohonan "${item.type?.name ?? 'surat'}" milik ${item.resident?.nama ?? '-'}?`)) {
            router.delete(`/admin/layanan-surat/${item.id}`, { preserveScroll: true });
        }
    };

    return (
        <DashboardLayout title="Layanan Surat Digital">
            <Head title="Layanan Surat Digital" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter status surat">
                    <Link
                        href="/admin/layanan-surat"
                        className={cn(
                            'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
                            !status ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                        )}
                    >
                        Semua <span className="tabular-nums opacity-80">({totalCount})</span>
                    </Link>
                    {(Object.keys(statuses) as LetterStatus[]).map((key) => (
                        <Link
                            key={key}
                            href={`/admin/layanan-surat?status=${key}`}
                            className={cn(
                                'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
                                status === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted',
                            )}
                        >
                            {statuses[key]} <span className="tabular-nums opacity-80">({counts[key] ?? 0})</span>
                        </Link>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <Link href="/admin/layanan-surat/format">
                            <Files className="h-4 w-4" aria-hidden="true" />
                            Format Surat
                        </Link>
                    </Button>
                    <Button type="button" variant="outline" onClick={() => { pinForm.clearErrors(); pinForm.reset(); setPinOpen(true); }}>
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        Buat / Reset PIN Warga
                    </Button>
                    <Button type="button" onClick={openCreate} disabled={letterTypes.length === 0}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Buat Surat
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Jenis & Nomor</TableHead>
                                <TableHead>Pemohon</TableHead>
                                <TableHead>Sumber</TableHead>
                                <TableHead>Keperluan & Lampiran</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {letters.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Belum ada data permohonan surat.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                letters.data.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{item.type?.name ?? '-'}</p>
                                            <p className="font-mono text-xs text-muted-foreground">{item.number ?? 'Belum bernomor'}</p>
                                            <p className="text-xs text-muted-foreground">{formatDateId(item.issued_at ?? item.created_at)}</p>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{item.resident?.nama ?? '-'}</p>
                                            <p className="font-mono text-xs text-muted-foreground">{item.resident?.nik ?? '-'}</p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={item.source === 'mandiri' ? 'default' : 'secondary'}>
                                                {item.source === 'mandiri' ? 'Mandiri' : 'Admin'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-xs">
                                            <p className="text-sm text-foreground">{item.purpose}</p>
                                            {item.rejection_reason && (
                                                <p className="mt-1 text-xs text-red-700">Alasan tolak: {item.rejection_reason}</p>
                                            )}
                                            {item.attachments && item.attachments.length > 0 && (
                                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                    {item.attachments.map((_, idx) => (
                                                        <a
                                                            key={idx}
                                                            href={`/admin/layanan-surat/${item.id}/lampiran/${idx}`}
                                                            className="inline-flex min-h-8 items-center gap-1 rounded border border-border bg-muted/50 px-2 text-xs text-primary hover:bg-muted"
                                                        >
                                                            <Paperclip className="h-3 w-3" aria-hidden="true" />
                                                            Syarat {idx + 1}
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={STATUS_BADGE[item.status]}>{item.status_label}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex flex-wrap justify-end gap-1">
                                                {item.status === 'diajukan' && (
                                                    <>
                                                        <Button type="button" size="sm" variant="outline" onClick={() => handleVerify(item)}>
                                                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                                            Verifikasi
                                                        </Button>
                                                        <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => openReject(item)}>
                                                            <XCircle className="h-4 w-4" aria-hidden="true" />
                                                            Tolak
                                                        </Button>
                                                    </>
                                                )}
                                                {item.status === 'diverifikasi' && (
                                                    <>
                                                        <Button type="button" size="sm" onClick={() => openIssue(item)}>
                                                            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                                                            Terbitkan
                                                        </Button>
                                                        <Button asChild size="sm" variant="outline">
                                                            <a href={`/admin/layanan-surat/${item.id}/pdf`} target="_blank" rel="noreferrer">
                                                                <FileText className="h-4 w-4" aria-hidden="true" />
                                                                Pratinjau PDF
                                                            </a>
                                                        </Button>
                                                        <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => openReject(item)}>
                                                            <XCircle className="h-4 w-4" aria-hidden="true" />
                                                            Tolak
                                                        </Button>
                                                    </>
                                                )}
                                                {item.status === 'selesai' && (
                                                    <>
                                                        <Button asChild size="sm" variant="outline">
                                                            <a href={`/admin/layanan-surat/${item.id}/pdf`} target="_blank" rel="noreferrer">
                                                                <FileText className="h-4 w-4" aria-hidden="true" />
                                                                PDF
                                                            </a>
                                                        </Button>
                                                        {item.verify_url && (
                                                            <Button asChild size="sm" variant="ghost">
                                                                <a href={item.verify_url} target="_blank" rel="noreferrer">
                                                                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                                                    Verifikasi
                                                                </a>
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                                {item.status !== 'selesai' && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        aria-label={`Hapus surat ${item.type?.name ?? ''}`}
                                                        className="text-destructive"
                                                        onClick={() => handleDelete(item)}
                                                    >
                                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {letters.last_page > 1 && (
                <nav aria-label="Navigasi halaman" className="flex flex-wrap justify-end gap-1.5">
                    {letters.links.map((link, idx) => (
                        <Button
                            key={idx}
                            asChild={Boolean(link.url)}
                            size="sm"
                            variant={link.active ? 'default' : 'outline'}
                            disabled={!link.url}
                        >
                            {link.url ? (
                                <Link href={link.url} dangerouslySetInnerHTML={{ __html: link.label }} />
                            ) : (
                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                            )}
                        </Button>
                    ))}
                </nav>
            )}

            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent title="Buat Surat Baru">
                    <form onSubmit={submitCreate} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="c_type" required>Format Surat</FieldLabel>
                            <Select
                                id="c_type"
                                value={createForm.data.letter_type_id}
                                onChange={(e) => createForm.setData({ ...createForm.data, letter_type_id: e.target.value, form_data: {} })}
                            >
                                {letterTypes.map((t) => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </Select>
                            <FieldError message={createForm.errors.letter_type_id} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="c_nik" required>NIK Penduduk (16 digit)</FieldLabel>
                            <Input
                                id="c_nik"
                                inputMode="numeric"
                                maxLength={16}
                                value={createForm.data.nik}
                                onChange={(e) => createForm.setData('nik', e.target.value.replace(/\D/g, ''))}
                            />
                            <FieldError message={createForm.errors.nik} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="c_purpose" required>Keperluan</FieldLabel>
                            <Input
                                id="c_purpose"
                                value={createForm.data.purpose}
                                onChange={(e) => createForm.setData('purpose', e.target.value)}
                            />
                            <FieldError message={createForm.errors.purpose} />
                        </Field>
                        {selectedType?.extra_fields?.map((field) => (
                            <Field key={field.key}>
                                <FieldLabel htmlFor={`cf_${field.key}`} required={field.required}>{field.label}</FieldLabel>
                                <Input
                                    id={`cf_${field.key}`}
                                    value={createForm.data.form_data[field.key] ?? ''}
                                    onChange={(e) =>
                                        createForm.setData('form_data', {
                                            ...createForm.data.form_data,
                                            [field.key]: e.target.value,
                                        })
                                    }
                                />
                                <FieldError message={createErrors[`form_data.${field.key}`]} />
                            </Field>
                        ))}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={createForm.processing}>Simpan Surat</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={pinOpen} onOpenChange={setPinOpen}>
                <DialogContent title="Buat / Reset PIN Layanan Mandiri">
                    <form onSubmit={submitPin} className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            PIN baru berupa 6 digit angka acak dan hanya ditampilkan sekali setelah disimpan. Serahkan langsung kepada warga bersangkutan.
                        </p>
                        <Field>
                            <FieldLabel htmlFor="pin_nik" required>NIK Penduduk (16 digit)</FieldLabel>
                            <Input
                                id="pin_nik"
                                inputMode="numeric"
                                maxLength={16}
                                value={pinForm.data.nik}
                                onChange={(e) => pinForm.setData('nik', e.target.value.replace(/\D/g, ''))}
                            />
                            <FieldError message={pinForm.errors.nik} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setPinOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={pinForm.processing}>Buat PIN Baru</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={issueTarget !== null} onOpenChange={(o) => !o && setIssueTarget(null)}>
                <DialogContent title="Terbitkan Surat Resmi">
                    <form onSubmit={submitIssue} className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Surat <strong>{issueTarget?.type?.name}</strong> untuk <strong>{issueTarget?.resident?.nama}</strong> akan diberi nomor urut otomatis dan QR verifikasi.
                        </p>
                        <Field>
                            <FieldLabel htmlFor="i_signer" required>Pejabat Penandatangan</FieldLabel>
                            <Select
                                id="i_signer"
                                value={issueForm.data.signer_official_id}
                                onChange={(e) => issueForm.setData('signer_official_id', e.target.value)}
                            >
                                {signers.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} — {s.jabatan} ({SIGNING_MODE_LABEL[s.signing_role]})
                                    </option>
                                ))}
                            </Select>
                            <FieldError message={issueForm.errors.signer_official_id} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setIssueTarget(null)}>Batal</Button>
                            <Button type="submit" disabled={issueForm.processing || signers.length === 0}>Terbitkan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={rejectTarget !== null} onOpenChange={(o) => !o && setRejectTarget(null)}>
                <DialogContent title="Tolak Permohonan Surat">
                    <form onSubmit={submitReject} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="r_reason" required>Alasan Penolakan</FieldLabel>
                            <Textarea
                                id="r_reason"
                                rows={3}
                                value={rejectForm.data.rejection_reason}
                                onChange={(e) => rejectForm.setData('rejection_reason', e.target.value)}
                            />
                            <FieldError message={rejectForm.errors.rejection_reason} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>Batal</Button>
                            <Button type="submit" variant="destructive" disabled={rejectForm.processing}>Tolak Surat</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
