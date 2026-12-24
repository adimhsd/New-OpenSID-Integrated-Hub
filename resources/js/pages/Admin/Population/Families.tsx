import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Scissors, Search, Trash2, UserMinus, Users } from 'lucide-react';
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
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { FamilyItem, Paginated, RoleOption, RtOptionItem } from '@/types';

export default function Families({
    families,
    dusuns,
    rts,
    candidates,
    socialClasses,
    shdkOptions,
    filters,
}: {
    families: Paginated<FamilyItem>;
    dusuns: Array<{ id: number; nama: string }>;
    rts: RtOptionItem[];
    candidates: Array<{ id: number; nik: string; nama: string; family_id: number | null }>;
    socialClasses: string[];
    shdkOptions: RoleOption[];
    filters: { search: string; dusun_id: string; status: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [formOpen, setFormOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<FamilyItem | null>(null);
    const [detail, setDetail] = React.useState<FamilyItem | null>(null);
    const [splitSource, setSplitSource] = React.useState<FamilyItem | null>(null);

    const form = useForm({ no_kk: '', rt_id: rts[0] ? String(rts[0].id) : '', alamat: '', kelas_sosial: '', kepala_keluarga_id: '' });
    const memberForm = useForm({ resident_id: '', shdk: 'anak' });
    const splitForm = useForm({
        no_kk: '',
        member_ids: [] as number[],
        kepala_keluarga_id: '',
        rt_id: '',
        alamat: '',
        event_date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            '/admin/kependudukan/keluarga',
            {
                search: merged.search || undefined,
                dusun_id: merged.dusun_id || undefined,
                status: merged.status || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ no_kk: '', rt_id: rts[0] ? String(rts[0].id) : '', alamat: '', kelas_sosial: '', kepala_keluarga_id: '' });
        setFormOpen(true);
    };

    const openEdit = (fam: FamilyItem) => {
        setEditing(fam);
        form.clearErrors();
        form.setData({
            no_kk: fam.no_kk,
            rt_id: fam.rt_id ? String(fam.rt_id) : '',
            alamat: fam.alamat ?? '',
            kelas_sosial: fam.kelas_sosial ?? '',
            kepala_keluarga_id: fam.kepala_keluarga_id ? String(fam.kepala_keluarga_id) : '',
        });
        setFormOpen(true);
    };

    const openSplit = (fam: FamilyItem) => {
        setSplitSource(fam);
        splitForm.clearErrors();
        splitForm.setData({
            no_kk: '',
            member_ids: [],
            kepala_keluarga_id: '',
            rt_id: fam.rt_id ? String(fam.rt_id) : '',
            alamat: fam.alamat ?? '',
            event_date: new Date().toISOString().slice(0, 10),
            notes: '',
        });
    };

    const toggleSplitMember = (id: number) => {
        const exists = splitForm.data.member_ids.includes(id);
        const next = exists ? splitForm.data.member_ids.filter((x) => x !== id) : [...splitForm.data.member_ids, id];
        splitForm.setData((prev) => ({
            ...prev,
            member_ids: next,
            kepala_keluarga_id: next.includes(Number(prev.kepala_keluarga_id))
                ? prev.kepala_keluarga_id
                : next[0] ? String(next[0]) : '',
        }));
    };

    const submitFamily = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setFormOpen(false);
        if (editing) {
            form.put(`/admin/kependudukan/keluarga/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/kependudukan/keluarga', { onSuccess });
        }
    };

    const currentDetail = detail ? families.data.find((f) => f.id === detail.id) ?? detail : null;

    return (
        <DashboardLayout title="Kartu Keluarga (KK)">
            <Head title="Kartu Keluarga" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search });
                    }}
                    className="flex flex-1 flex-wrap items-center gap-2"
                >
                    <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input aria-label="Cari nomor KK atau nama kepala keluarga" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari No. KK, nama kepala..." className="pl-9" />
                    </div>
                    <Select aria-label="Filter dusun KK" value={filters.dusun_id} onChange={(e) => applyFilter({ dusun_id: e.target.value })} className="w-auto min-w-[150px]">
                        <option value="">Semua Dusun</option>
                        {dusuns.map((d) => <option key={d.id} value={String(d.id)}>{d.nama}</option>)}
                    </Select>
                    <Select aria-label="Filter status KK" value={filters.status} onChange={(e) => applyFilter({ status: e.target.value })} className="w-auto min-w-[140px]">
                        <option value="active">KK Aktif</option>
                        <option value="inactive">Non-Aktif</option>
                        <option value="all">Semua</option>
                    </Select>
                    <Button type="submit" variant="outline">Filter</Button>
                </form>

                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah KK
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>No. KK &amp; Kepala Keluarga</TableHead>
                                <TableHead>Wilayah</TableHead>
                                <TableHead>Anggota Hidup</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {families.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada data KK.</TableCell>
                                </TableRow>
                            ) : (
                                families.data.map((f) => (
                                    <TableRow key={f.id}>
                                        <TableCell>
                                            <p className="font-mono text-sm font-semibold text-primary">{f.no_kk}</p>
                                            <p className="text-xs text-foreground">{f.kepala_keluarga?.nama || 'Belum ditentukan'}</p>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {f.rt ? `${f.rt.rw?.dusun?.nama ?? ''} / RW ${f.rt.rw?.nomor ?? '-'} / RT ${f.rt.nomor}` : '-'}
                                        </TableCell>
                                        <TableCell><Badge variant="default">{f.living_members_count ?? 0} jiwa</Badge></TableCell>
                                        <TableCell>
                                            <Badge variant={f.is_active ? 'success' : 'secondary'}>{f.is_active ? 'Aktif' : 'Non-Aktif'}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Button type="button" size="sm" variant="outline" onClick={() => setDetail(f)}>
                                                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                                    Anggota
                                                </Button>
                                                {(f.living_members_count ?? 0) >= 2 && (
                                                    <Button type="button" size="sm" variant="outline" onClick={() => openSplit(f)}>
                                                        <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                                                        Pecah KK
                                                    </Button>
                                                )}
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit KK ${f.no_kk}`} onClick={() => openEdit(f)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus KK ${f.no_kk}`} className="text-destructive" onClick={() => window.confirm(`Hapus KK ${f.no_kk}?`) && router.delete(`/admin/kependudukan/keluarga/${f.id}`)}>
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

            {/* Form KK */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent title={editing ? 'Edit Kartu Keluarga' : 'Tambah Kartu Keluarga'}>
                    <form onSubmit={submitFamily} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="f_nokk" required>Nomor KK (16 digit)</FieldLabel>
                            <Input id="f_nokk" inputMode="numeric" maxLength={16} value={form.data.no_kk} onChange={(e) => form.setData('no_kk', e.target.value)} />
                            <FieldError message={form.errors.no_kk} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="f_rt">Wilayah RT/RW/Dusun</FieldLabel>
                            <Select id="f_rt" value={form.data.rt_id} onChange={(e) => form.setData('rt_id', e.target.value)}>
                                <option value="">Pilih RT</option>
                                {rts.map((rt) => <option key={rt.id} value={String(rt.id)}>{rt.label}</option>)}
                            </Select>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="f_alamat">Alamat KK</FieldLabel>
                            <Input id="f_alamat" value={form.data.alamat} onChange={(e) => form.setData('alamat', e.target.value)} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="f_kelas">Kelas Sosial</FieldLabel>
                                <Select id="f_kelas" value={form.data.kelas_sosial} onChange={(e) => form.setData('kelas_sosial', e.target.value)}>
                                    <option value="">Belum ditetapkan</option>
                                    {socialClasses.map((s) => <option key={s} value={s}>{s}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="f_head">Kepala Keluarga</FieldLabel>
                                <Select id="f_head" value={form.data.kepala_keluarga_id} onChange={(e) => form.setData('kepala_keluarga_id', e.target.value)}>
                                    <option value="">Pilih nanti / otomatis</option>
                                    {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama} ({c.nik})</option>)}
                                </Select>
                            </Field>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Detail Anggota KK */}
            <Dialog open={currentDetail !== null} onOpenChange={(o) => !o && setDetail(null)}>
                <DialogContent title={currentDetail ? `Anggota KK ${currentDetail.no_kk}` : ''} className="max-w-2xl">
                    {currentDetail && (
                        <div className="space-y-5">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nama &amp; NIK</TableHead>
                                        <TableHead>SHDK</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Lepas</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(currentDetail.members ?? []).map((m) => (
                                        <TableRow key={m.id}>
                                            <TableCell>
                                                <p className="font-medium">{m.nama}</p>
                                                <p className="font-mono text-xs text-muted-foreground">{m.nik}</p>
                                            </TableCell>
                                            <TableCell className="text-xs">{m.shdk_label}</TableCell>
                                            <TableCell>
                                                <Badge variant={m.status_dasar === 'hidup' ? 'success' : 'secondary'}>{m.status_dasar_label}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    aria-label={`Lepas ${m.nama} dari KK`}
                                                    className="text-destructive"
                                                    onClick={() => window.confirm(`Lepas ${m.nama} dari KK ini?`) && router.delete(`/admin/kependudukan/keluarga/${currentDetail.id}/anggota/${m.id}`, { preserveScroll: true })}
                                                >
                                                    <UserMinus className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    memberForm.post(`/admin/kependudukan/keluarga/${currentDetail.id}/anggota`, {
                                        preserveScroll: true,
                                        onSuccess: () => memberForm.reset('resident_id'),
                                    });
                                }}
                                className="flex flex-wrap items-end gap-2 border-t border-border pt-4"
                            >
                                <Field className="min-w-[200px] flex-1">
                                    <FieldLabel htmlFor="m_res">Tambah / Pindahkan Penduduk ke KK ini</FieldLabel>
                                    <Select id="m_res" value={memberForm.data.resident_id} onChange={(e) => memberForm.setData('resident_id', e.target.value)}>
                                        <option value="">Pilih Penduduk</option>
                                        {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama} ({c.nik})</option>)}
                                    </Select>
                                </Field>
                                <Field className="w-40">
                                    <FieldLabel htmlFor="m_shdk">SHDK</FieldLabel>
                                    <Select id="m_shdk" value={memberForm.data.shdk} onChange={(e) => memberForm.setData('shdk', e.target.value)}>
                                        {shdkOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </Select>
                                </Field>
                                <Button type="submit" disabled={memberForm.processing}>Tambahkan</Button>
                            </form>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Pecah KK */}
            <Dialog open={splitSource !== null} onOpenChange={(o) => !o && setSplitSource(null)}>
                <DialogContent
                    title={splitSource ? `Pecah KK: ${splitSource.no_kk}` : ''}
                    description="Pilih anggota hidup yang akan pindah ke Nomor KK baru."
                    className="max-w-xl"
                >
                    {splitSource && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                splitForm.post(`/admin/kependudukan/keluarga/${splitSource.id}/pecah`, {
                                    onSuccess: () => setSplitSource(null),
                                });
                            }}
                            className="space-y-4"
                        >
                            <Field>
                                <FieldLabel htmlFor="sp_nokk" required>Nomor KK Baru (16 digit)</FieldLabel>
                                <Input id="sp_nokk" inputMode="numeric" maxLength={16} value={splitForm.data.no_kk} onChange={(e) => splitForm.setData('no_kk', e.target.value)} />
                                <FieldError message={splitForm.errors.no_kk} />
                            </Field>
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-foreground">Pilih Anggota yang Dipecah</p>
                                {(splitSource.members ?? []).filter((m) => m.status_dasar === 'hidup').map((m) => (
                                    <label key={m.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={splitForm.data.member_ids.includes(m.id)}
                                            onChange={() => toggleSplitMember(m.id)}
                                            className="h-4 w-4 accent-primary"
                                        />
                                        <span>{m.nama} <span className="text-xs text-muted-foreground">({m.shdk_label})</span></span>
                                    </label>
                                ))}
                                <FieldError message={splitForm.errors.member_ids} />
                            </div>
                            <Field>
                                <FieldLabel htmlFor="sp_head" required>Kepala Keluarga Baru</FieldLabel>
                                <Select id="sp_head" value={splitForm.data.kepala_keluarga_id} onChange={(e) => splitForm.setData('kepala_keluarga_id', e.target.value)}>
                                    <option value="">Pilih dari anggota terpilih</option>
                                    {(splitSource.members ?? [])
                                        .filter((m) => splitForm.data.member_ids.includes(m.id))
                                        .map((m) => <option key={m.id} value={String(m.id)}>{m.nama}</option>)}
                                </Select>
                                <FieldError message={splitForm.errors.kepala_keluarga_id} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="sp_rt">Wilayah RT Baru</FieldLabel>
                                <Select id="sp_rt" value={splitForm.data.rt_id} onChange={(e) => splitForm.setData('rt_id', e.target.value)}>
                                    {rts.map((rt) => <option key={rt.id} value={String(rt.id)}>{rt.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="sp_alamat">Alamat Baru</FieldLabel>
                                <Input id="sp_alamat" value={splitForm.data.alamat} onChange={(e) => splitForm.setData('alamat', e.target.value)} />
                            </Field>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSplitSource(null)}>Batal</Button>
                                <Button type="submit" disabled={splitForm.processing}>Proses Pecah KK</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
