import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, UsersRound } from 'lucide-react';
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
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { OfficialItem, RoleOption } from '@/types';

export default function Officials({
    officials,
    units,
    signingRoles,
}: {
    officials: OfficialItem[];
    units: RoleOption[];
    signingRoles: RoleOption[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<OfficialItem | null>(null);

    const form = useForm({
        name: '',
        jabatan: '',
        unit: 'pemerintah_desa',
        nip: '',
        niap: '',
        pendidikan: '',
        telepon: '',
        signing_role: 'none',
        urut: '1',
        is_active: true,
        photo: null as File | null,
        remove_photo: false,
    });

    const unitLabel = (val: string) => units.find((u) => u.value === val)?.label ?? val;
    const signLabel = (val: string) => signingRoles.find((s) => s.value === val)?.label ?? val;

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            name: '',
            jabatan: '',
            unit: 'pemerintah_desa',
            nip: '',
            niap: '',
            pendidikan: '',
            telepon: '',
            signing_role: 'none',
            urut: String(officials.length + 1),
            is_active: true,
            photo: null,
            remove_photo: false,
        });
        setOpen(true);
    };

    const openEdit = (item: OfficialItem) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            name: item.name,
            jabatan: item.jabatan,
            unit: item.unit,
            nip: item.nip ?? '',
            niap: item.niap ?? '',
            pendidikan: item.pendidikan ?? '',
            telepon: item.telepon ?? '',
            signing_role: item.signing_role,
            urut: String(item.urut),
            is_active: item.is_active,
            photo: null,
            remove_photo: false,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/perangkat-desa/${editing.id}` : '/admin/perangkat-desa';
        form.post(url, {
            forceFormData: true,
            onSuccess: () => setOpen(false),
        });
    };

    const handleDelete = (item: OfficialItem) => {
        if (window.confirm(`Hapus ${item.name} (${item.jabatan})?`)) {
            router.delete(`/admin/perangkat-desa/${item.id}`);
        }
    };

    return (
        <DashboardLayout title="Perangkat Desa & SOTK">
            <Head title="Perangkat Desa & SOTK" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    Kelola susunan Pemerintah Desa, BPD, LPM, Karang Taruna, dan PKK beserta hak penandatanganan surat.
                </p>
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Perangkat
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama &amp; Jabatan</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead>TTD Surat</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {officials.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                        Belum ada data perangkat desa.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                officials.map((o) => (
                                    <TableRow key={o.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {o.photo_url ? (
                                                    <img src={o.photo_url} alt={o.name} className="h-10 w-10 rounded-full object-cover border border-border" />
                                                ) : (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                        <UsersRound className="h-5 w-5" aria-hidden="true" />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-medium text-foreground">{o.name}</p>
                                                    <p className="text-xs text-muted-foreground">{o.jabatan}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell><Badge variant="secondary">{unitLabel(o.unit)}</Badge></TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{signLabel(o.signing_role)}</TableCell>
                                        <TableCell>
                                            <Badge variant={o.is_active ? 'success' : 'secondary'}>
                                                {o.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" onClick={() => openEdit(o)} aria-label={`Edit ${o.name}`}>
                                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:bg-red-50"
                                                    onClick={() => handleDelete(o)}
                                                    aria-label={`Hapus ${o.name}`}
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
                <DialogContent title={editing ? 'Edit Perangkat Desa' : 'Tambah Perangkat Desa'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="o_name" required>Nama Lengkap</FieldLabel>
                                <Input id="o_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                <FieldError message={form.errors.name} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="o_jabatan" required>Jabatan</FieldLabel>
                                <Input id="o_jabatan" value={form.data.jabatan} onChange={(e) => form.setData('jabatan', e.target.value)} />
                                <FieldError message={form.errors.jabatan} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="o_unit" required>Unit / Lembaga</FieldLabel>
                                <Select id="o_unit" value={form.data.unit} onChange={(e) => form.setData('unit', e.target.value)}>
                                    {units.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="o_sign" required>Peran Tanda Tangan Surat</FieldLabel>
                                <Select id="o_sign" value={form.data.signing_role} onChange={(e) => form.setData('signing_role', e.target.value)}>
                                    {signingRoles.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </Select>
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="o_nip">NIP</FieldLabel>
                                <Input id="o_nip" value={form.data.nip} onChange={(e) => form.setData('nip', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="o_niap">NIAP</FieldLabel>
                                <Input id="o_niap" value={form.data.niap} onChange={(e) => form.setData('niap', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="o_urut">Urutan</FieldLabel>
                                <Input id="o_urut" type="number" min={1} value={form.data.urut} onChange={(e) => form.setData('urut', e.target.value)} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="o_pend">Pendidikan</FieldLabel>
                                <Input id="o_pend" value={form.data.pendidikan} onChange={(e) => form.setData('pendidikan', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="o_telp">Telepon / WA</FieldLabel>
                                <Input id="o_telp" value={form.data.telepon} onChange={(e) => form.setData('telepon', e.target.value)} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="o_photo">Foto Profil (Opsional)</FieldLabel>
                            <input
                                id="o_photo"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('photo', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldHint>Otomatis dikonversi ke WebP. Maksimal 2 MB.</FieldHint>
                            <FieldError message={form.errors.photo} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className="h-4 w-4 accent-primary"
                            />
                            Aktif &amp; tampil di halaman publik SOTK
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
