import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, UserMinus, Users } from 'lucide-react';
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
import type { CommunityGroupItem, Paginated } from '@/types';

export default function Groups({
    groups,
    categories,
    candidates,
}: {
    groups: Paginated<CommunityGroupItem>;
    categories: string[];
    candidates: Array<{ id: number; nik: string; nama: string }>;
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<CommunityGroupItem | null>(null);
    const [detail, setDetail] = React.useState<CommunityGroupItem | null>(null);

    const form = useForm({ nama: '', kode: '', kategori: categories[0] ?? 'Lainnya', ketua_resident_id: '', keterangan: '', is_active: true });
    const memberForm = useForm({ resident_id: '', jabatan: 'Anggota', no_anggota: '' });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ nama: '', kode: '', kategori: categories[0] ?? 'Lainnya', ketua_resident_id: '', keterangan: '', is_active: true });
        setOpen(true);
    };

    const openEdit = (g: CommunityGroupItem) => {
        setEditing(g);
        form.clearErrors();
        form.setData({
            nama: g.nama,
            kode: g.kode,
            kategori: g.kategori,
            ketua_resident_id: g.ketua_resident_id ? String(g.ketua_resident_id) : '',
            keterangan: g.keterangan ?? '',
            is_active: g.is_active,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setOpen(false);
        if (editing) {
            form.put(`/admin/kependudukan/kelompok/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/kependudukan/kelompok', { onSuccess });
        }
    };

    const currentDetail = detail ? groups.data.find((g) => g.id === detail.id) ?? detail : null;

    return (
        <DashboardLayout title="Kelompok Masyarakat">
            <Head title="Kelompok Masyarakat" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Data Kelompok Tani, PKK, Karang Taruna, Posyandu, dan lembaga warga lainnya.</p>
                <Button type="button" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Tambah Kelompok</Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Kelompok</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Ketua</TableHead>
                                <TableHead>Anggota</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {groups.data.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada data kelompok.</TableCell></TableRow>
                            ) : (
                                groups.data.map((g) => (
                                    <TableRow key={g.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{g.nama}</p>
                                            <p className="font-mono text-xs text-muted-foreground">{g.kode}</p>
                                        </TableCell>
                                        <TableCell><Badge variant="secondary">{g.kategori}</Badge></TableCell>
                                        <TableCell className="text-sm">{g.ketua?.nama || '-'}</TableCell>
                                        <TableCell><Badge variant="default">{g.members_count ?? 0} orang</Badge></TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="outline" onClick={() => setDetail(g)}><Users className="h-3.5 w-3.5" aria-hidden="true" />Anggota</Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit kelompok ${g.nama}`} onClick={() => openEdit(g)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus kelompok ${g.nama}`} className="text-destructive" onClick={() => window.confirm(`Hapus kelompok ${g.nama}?`) && router.delete(`/admin/kependudukan/kelompok/${g.id}`)}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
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
                <DialogContent title={editing ? 'Edit Kelompok' : 'Tambah Kelompok'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field><FieldLabel htmlFor="g_nama" required>Nama Kelompok</FieldLabel><Input id="g_nama" value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} /><FieldError message={form.errors.nama} /></Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field><FieldLabel htmlFor="g_kode" required>Kode</FieldLabel><Input id="g_kode" value={form.data.kode} onChange={(e) => form.setData('kode', e.target.value)} /><FieldError message={form.errors.kode} /></Field>
                            <Field>
                                <FieldLabel htmlFor="g_kat" required>Kategori</FieldLabel>
                                <Select id="g_kat" value={form.data.kategori} onChange={(e) => form.setData('kategori', e.target.value)}>
                                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                                </Select>
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="g_ketua">Ketua</FieldLabel>
                            <Select id="g_ketua" value={form.data.ketua_resident_id} onChange={(e) => form.setData('ketua_resident_id', e.target.value)}>
                                <option value="">Pilih Ketua</option>
                                {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama}</option>)}
                            </Select>
                        </Field>
                        <Field><FieldLabel htmlFor="g_ket">Keterangan</FieldLabel><Textarea id="g_ket" rows={2} value={form.data.keterangan} onChange={(e) => form.setData('keterangan', e.target.value)} /></Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={currentDetail !== null} onOpenChange={(o) => !o && setDetail(null)}>
                <DialogContent title={currentDetail ? `Anggota: ${currentDetail.nama}` : ''} className="max-w-xl">
                    {currentDetail && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                {(currentDetail.members ?? []).map((m) => (
                                    <div key={m.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                                        <div><p className="font-medium">{m.nama}</p><p className="text-xs text-muted-foreground">{m.nik} &middot; {m.pivot?.jabatan ?? 'Anggota'}</p></div>
                                        <Button type="button" size="sm" variant="ghost" aria-label={`Hapus ${m.nama} dari kelompok`} className="text-destructive" onClick={() => router.delete(`/admin/kependudukan/kelompok/${currentDetail.id}/anggota/${m.id}`, { preserveScroll: true })}><UserMinus className="h-4 w-4" aria-hidden="true" /></Button>
                                    </div>
                                ))}
                            </div>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    memberForm.post(`/admin/kependudukan/kelompok/${currentDetail.id}/anggota`, { preserveScroll: true, onSuccess: () => memberForm.reset('resident_id', 'no_anggota') });
                                }}
                                className="flex flex-wrap items-end gap-2 border-t border-border pt-3"
                            >
                                <Field className="min-w-[180px] flex-1">
                                    <FieldLabel htmlFor="gm_res">Penduduk</FieldLabel>
                                    <Select id="gm_res" value={memberForm.data.resident_id} onChange={(e) => memberForm.setData('resident_id', e.target.value)}>
                                        <option value="">Pilih Penduduk</option>
                                        {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama}</option>)}
                                    </Select>
                                </Field>
                                <Field className="w-36">
                                    <FieldLabel htmlFor="gm_jab">Jabatan</FieldLabel>
                                    <Input id="gm_jab" value={memberForm.data.jabatan} onChange={(e) => memberForm.setData('jabatan', e.target.value)} />
                                </Field>
                                <Button type="submit" disabled={memberForm.processing}>Tambah</Button>
                            </form>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
