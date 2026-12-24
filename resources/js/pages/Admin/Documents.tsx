import { Head, router, useForm } from '@inertiajs/react';
import { Download, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatBytes, type Paginated, type PublicDocumentItem, type RoleOption } from '@/types';

export default function Documents({
    documents,
    categories,
    types,
}: {
    documents: Paginated<PublicDocumentItem>;
    categories: RoleOption[];
    types: RoleOption[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<PublicDocumentItem | null>(null);

    const form = useForm({
        title: '',
        description: '',
        ppid_category: 'berkala',
        document_type: 'laporan',
        nomor_dokumen: '',
        year: String(new Date().getFullYear()),
        is_published: true,
        file: null as File | null,
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            title: '',
            description: '',
            ppid_category: 'berkala',
            document_type: 'laporan',
            nomor_dokumen: '',
            year: String(new Date().getFullYear()),
            is_published: true,
            file: null,
        });
        setOpen(true);
    };

    const openEdit = (doc: PublicDocumentItem) => {
        setEditing(doc);
        form.clearErrors();
        form.setData({
            title: doc.title,
            description: doc.description ?? '',
            ppid_category: doc.ppid_category,
            document_type: doc.document_type,
            nomor_dokumen: doc.nomor_dokumen ?? '',
            year: String(doc.year),
            is_published: doc.is_published,
            file: null,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/dokumen/${editing.id}` : '/admin/dokumen';
        form.post(url, { forceFormData: true, onSuccess: () => setOpen(false) });
    };

    return (
        <DashboardLayout title="Dokumen Publik & PPID">
            <Head title="Kelola Dokumen PPID" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    Dokumen disimpan di penyimpanan privat; berkas bertanda <strong>Dikecualikan</strong> atau <strong>Draft</strong> hanya dapat diunduh Admin.
                </p>
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Unggah Dokumen
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Dokumen</TableHead>
                                <TableHead>PPID</TableHead>
                                <TableHead>Tahun</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Unduhan</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {documents.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Belum ada dokumen.</TableCell>
                                </TableRow>
                            ) : (
                                documents.data.map((d) => (
                                    <TableRow key={d.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{d.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {d.type_label}
                                                {d.nomor_dokumen ? ` · No. ${d.nomor_dokumen}` : ''}
                                                {' · '}
                                                {formatBytes(d.file_size)}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={d.ppid_category === 'dikecualikan' ? 'destructive' : 'default'}>
                                                {d.ppid_category === 'dikecualikan' && <Lock className="h-3 w-3" aria-hidden="true" />}
                                                {d.ppid_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{d.year}</TableCell>
                                        <TableCell>
                                            <Badge variant={d.is_published && d.ppid_category !== 'dikecualikan' ? 'success' : 'secondary'}>
                                                {d.is_published && d.ppid_category !== 'dikecualikan' ? 'Publik' : 'Internal'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{d.downloads_count}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button asChild size="sm" variant="ghost">
                                                    <a href={`/informasi-publik/${d.id}/unduh`} aria-label={`Unduh ${d.title}`}>
                                                        <Download className="h-4 w-4" aria-hidden="true" />
                                                    </a>
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit dokumen ${d.title}`} onClick={() => openEdit(d)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus dokumen ${d.title}`} className="text-destructive" onClick={() => window.confirm(`Hapus dokumen "${d.title}"?`) && router.delete(`/admin/dokumen/${d.id}`)}>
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
                <DialogContent title={editing ? 'Edit Dokumen' : 'Unggah Dokumen Baru'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="d_title" required>Judul Dokumen</FieldLabel>
                            <Input id="d_title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                            <FieldError message={form.errors.title} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="d_ppid" required>Kategori PPID</FieldLabel>
                                <Select id="d_ppid" value={form.data.ppid_category} onChange={(e) => form.setData('ppid_category', e.target.value)}>
                                    {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="d_type" required>Jenis Dokumen</FieldLabel>
                                <Select id="d_type" value={form.data.document_type} onChange={(e) => form.setData('document_type', e.target.value)}>
                                    {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </Select>
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="d_nomor">Nomor Dokumen</FieldLabel>
                                <Input id="d_nomor" value={form.data.nomor_dokumen} onChange={(e) => form.setData('nomor_dokumen', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="d_year" required>Tahun</FieldLabel>
                                <Input id="d_year" type="number" min={1990} max={2100} value={form.data.year} onChange={(e) => form.setData('year', e.target.value)} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="d_desc">Keterangan</FieldLabel>
                            <Textarea id="d_desc" rows={2} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="d_file" required={!editing}>Berkas Dokumen</FieldLabel>
                            <input
                                id="d_file"
                                type="file"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('file', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldHint>PDF, Word, Excel, atau gambar maksimal 10 MB.</FieldHint>
                            <FieldError message={form.errors.file} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Publikasikan (kecuali kategori Dikecualikan)
                        </label>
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
