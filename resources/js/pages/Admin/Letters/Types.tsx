import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { LetterExtraField, LetterTypeItem } from '@/types';

interface TypeFormState {
    name: string;
    classification_code: string;
    requirements: string;
    template: string;
    extra_fields: LetterExtraField[];
    is_mandiri_enabled: boolean;
    is_active: boolean;
}

const emptyForm: TypeFormState = {
    name: '',
    classification_code: '470',
    requirements: '',
    template: '',
    extra_fields: [],
    is_mandiri_enabled: true,
    is_active: true,
};

export default function LetterTypes({
    types,
    placeholders,
}: {
    types: LetterTypeItem[];
    placeholders: string[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<LetterTypeItem | null>(null);
    const form = useForm<TypeFormState>(emptyForm);
    const formErrors = form.errors as Record<string, string | undefined>;

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData(emptyForm);
        setOpen(true);
    };

    const openEdit = (t: LetterTypeItem) => {
        setEditing(t);
        form.clearErrors();
        form.setData({
            name: t.name,
            classification_code: t.classification_code,
            requirements: t.requirements ?? '',
            template: t.template,
            extra_fields: (t.extra_fields ?? []).map((f) => ({ key: f.key, label: f.label, required: Boolean(f.required) })),
            is_mandiri_enabled: t.is_mandiri_enabled,
            is_active: t.is_active,
        });
        setOpen(true);
    };

    const addExtraField = () => {
        form.setData('extra_fields', [...form.data.extra_fields, { key: '', label: '', required: false }]);
    };

    const updateExtraField = (index: number, patch: Partial<LetterExtraField>) => {
        form.setData(
            'extra_fields',
            form.data.extra_fields.map((f, i) => (i === index ? { ...f, ...patch } : f)),
        );
    };

    const removeExtraField = (index: number) => {
        form.setData(
            'extra_fields',
            form.data.extra_fields.filter((_, i) => i !== index),
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) form.put(`/admin/layanan-surat/format/${editing.id}`, options);
        else form.post('/admin/layanan-surat/format', options);
    };

    return (
        <DashboardLayout title="Format & Template Surat">
            <Head title="Format Surat" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button asChild variant="outline">
                    <Link href="/admin/layanan-surat">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke Permohonan
                    </Link>
                </Button>
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Format
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Format</TableHead>
                                <TableHead>Kode Arsip</TableHead>
                                <TableHead className="text-right">Dipakai</TableHead>
                                <TableHead>Mandiri</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {types.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Belum ada format surat.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                types.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{t.name}</p>
                                            {(t.extra_fields?.length ?? 0) > 0 && (
                                                <p className="text-xs text-muted-foreground">
                                                    {t.extra_fields!.length} isian tambahan
                                                </p>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">{t.classification_code}</TableCell>
                                        <TableCell className="text-right tabular-nums">{t.letters_count ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={t.is_mandiri_enabled ? 'default' : 'secondary'}>
                                                {t.is_mandiri_enabled ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={t.is_active ? 'success' : 'secondary'}>
                                                {t.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit ${t.name}`} onClick={() => openEdit(t)}>
                                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    aria-label={`Hapus ${t.name}`}
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        window.confirm(`Hapus format "${t.name}"?`) &&
                                                        router.delete(`/admin/layanan-surat/format/${t.id}`, { preserveScroll: true })
                                                    }
                                                >
                                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent title={editing ? 'Edit Format Surat' : 'Tambah Format Surat'} className="max-w-3xl">
                    <form onSubmit={submit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="lt_name" required>Nama Format Surat</FieldLabel>
                                <Input id="lt_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                <FieldError message={form.errors.name} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="lt_code" required>Kode Klasifikasi</FieldLabel>
                                <Input
                                    id="lt_code"
                                    value={form.data.classification_code}
                                    placeholder="470"
                                    onChange={(e) => form.setData('classification_code', e.target.value)}
                                />
                                <FieldError message={form.errors.classification_code} />
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="lt_req">Persyaratan (satu baris per item)</FieldLabel>
                            <Textarea
                                id="lt_req"
                                rows={3}
                                value={form.data.requirements}
                                placeholder={'Fotokopi KTP\nFotokopi KK'}
                                onChange={(e) => form.setData('requirements', e.target.value)}
                            />
                            <FieldError message={form.errors.requirements} />
                        </Field>

                        <div className="space-y-2 rounded-lg border border-border p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-medium text-foreground">Isian Tambahan (opsional)</p>
                                <Button type="button" size="sm" variant="outline" onClick={addExtraField}>
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    Tambah Isian
                                </Button>
                            </div>
                            {form.data.extra_fields.length === 0 ? (
                                <p className="text-xs text-muted-foreground">Tidak ada isian tambahan khusus.</p>
                            ) : (
                                form.data.extra_fields.map((f, idx) => (
                                    <div key={idx} className="grid gap-2 sm:grid-cols-12 sm:items-start">
                                        <div className="sm:col-span-4">
                                            <Input
                                                aria-label={`Kode isian ${idx + 1}`}
                                                placeholder="nama_usaha"
                                                value={f.key}
                                                onChange={(e) => updateExtraField(idx, { key: e.target.value })}
                                            />
                                            <FieldError message={formErrors[`extra_fields.${idx}.key`]} />
                                        </div>
                                        <div className="sm:col-span-5">
                                            <Input
                                                aria-label={`Label isian ${idx + 1}`}
                                                placeholder="Nama Usaha"
                                                value={f.label}
                                                onChange={(e) => updateExtraField(idx, { label: e.target.value })}
                                            />
                                            <FieldError message={formErrors[`extra_fields.${idx}.label`]} />
                                        </div>
                                        <label className="flex min-h-11 cursor-pointer items-center gap-1.5 text-xs sm:col-span-2">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(f.required)}
                                                onChange={(e) => updateExtraField(idx, { required: e.target.checked })}
                                                className="h-4 w-4 accent-primary"
                                            />
                                            Wajib
                                        </label>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            aria-label={`Hapus isian ${idx + 1}`}
                                            className="text-destructive sm:col-span-1"
                                            onClick={() => removeExtraField(idx)}
                                        >
                                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                    </div>
                                ))
                            )}
                        </div>

                        <Field>
                            <FieldLabel htmlFor="lt_tpl" required>Template HTML Surat</FieldLabel>
                            <Textarea
                                id="lt_tpl"
                                rows={8}
                                className="font-mono text-xs"
                                value={form.data.template}
                                onChange={(e) => form.setData('template', e.target.value)}
                            />
                            <FieldError message={form.errors.template} />
                            <div className="pt-2">
                                <p className="mb-1.5 text-xs text-muted-foreground">Kode isian bawaan yang dapat disisipkan:</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {placeholders.map((p) => (
                                        <span
                                            key={p}
                                            className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                                        >
                                            [{p}]
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Field>

                        <div className="flex flex-wrap gap-6 pt-1">
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_mandiri_enabled}
                                    onChange={(e) => form.setData('is_mandiri_enabled', e.target.checked)}
                                    className="h-4 w-4 accent-primary"
                                />
                                Tersedia di Layanan Mandiri warga
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(e) => form.setData('is_active', e.target.checked)}
                                    className="h-4 w-4 accent-primary"
                                />
                                Format aktif
                            </label>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
