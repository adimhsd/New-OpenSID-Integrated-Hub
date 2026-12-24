import { Head, router, useForm } from '@inertiajs/react';
import {
    Activity,
    Download,
    Eye,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
    Upload,
} from 'lucide-react';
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
import {
    formatDateId,
    type Paginated,
    type PopulationLookupsType,
    type ResidentItem,
    type RtOptionItem,
} from '@/types';

const statusBadgeVariant = (status: string) => {
    if (status === 'hidup') return 'success' as const;
    if (status === 'mati') return 'destructive' as const;
    return 'warning' as const;
};

export default function Residents({
    residents,
    stats,
    dusuns,
    rts,
    families,
    lookups,
    filters,
}: {
    residents: Paginated<ResidentItem>;
    stats: { total_hidup: number; laki_laki: number; perempuan: number; tidak_tetap: number; non_aktif: number };
    dusuns: Array<{ id: number; nama: string }>;
    rts: RtOptionItem[];
    families: Array<{ id: number; no_kk: string; alamat: string | null; rt_id: number | null }>;
    lookups: PopulationLookupsType;
    filters: { search: string; dusun_id: string; status_dasar: string; jenis_kelamin: string; status_kawin: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [formOpen, setFormOpen] = React.useState(false);
    const [importOpen, setImportOpen] = React.useState(false);
    const [detailItem, setDetailItem] = React.useState<ResidentItem | null>(null);
    const [mutItem, setMutItem] = React.useState<ResidentItem | null>(null);
    const [editing, setEditing] = React.useState<ResidentItem | null>(null);

    const form = useForm({
        nik: '',
        nama: '',
        family_id: '',
        shdk: 'anak',
        rt_id: rts[0] ? String(rts[0].id) : '',
        jenis_kelamin: 'L',
        tempat_lahir: 'Kuningan',
        tanggal_lahir: '',
        agama: 'ISLAM',
        pendidikan: 'SLTA/SEDERAJAT',
        pekerjaan: 'BELUM/TIDAK BEKERJA',
        status_kawin: 'BELUM KAWIN',
        golongan_darah: 'TIDAK TAHU',
        kewarganegaraan: 'WNI',
        nama_ayah: '',
        nama_ibu: '',
        alamat: '',
        telepon: '',
        status_penduduk: 'tetap',
        catatan: '',
        foto: null as File | null,
    });

    const importForm = useForm({ file: null as File | null });
    const mutForm = useForm({
        resident_id: '',
        event_type: 'pindah',
        event_date: new Date().toISOString().slice(0, 10),
        death_cause: '',
        destination_address: '',
        notes: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get(
            '/admin/kependudukan/penduduk',
            {
                search: merged.search || undefined,
                dusun_id: merged.dusun_id || undefined,
                status_dasar: merged.status_dasar || undefined,
                jenis_kelamin: merged.jenis_kelamin || undefined,
                status_kawin: merged.status_kawin || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const exportUrl = `/admin/kependudukan/penduduk/ekspor?${new URLSearchParams({
        status_dasar: filters.status_dasar,
        dusun_id: filters.dusun_id,
        search,
    }).toString()}`;

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            nik: '',
            nama: '',
            family_id: '',
            shdk: 'kepala_keluarga',
            rt_id: rts[0] ? String(rts[0].id) : '',
            jenis_kelamin: 'L',
            tempat_lahir: 'Kuningan',
            tanggal_lahir: '',
            agama: 'ISLAM',
            pendidikan: 'SLTA/SEDERAJAT',
            pekerjaan: 'BELUM/TIDAK BEKERJA',
            status_kawin: 'BELUM KAWIN',
            golongan_darah: 'TIDAK TAHU',
            kewarganegaraan: 'WNI',
            nama_ayah: '',
            nama_ibu: '',
            alamat: '',
            telepon: '',
            status_penduduk: 'tetap',
            catatan: '',
            foto: null,
        });
        setFormOpen(true);
    };

    const openEdit = (r: ResidentItem) => {
        setEditing(r);
        form.clearErrors();
        form.setData({
            nik: r.nik,
            nama: r.nama,
            family_id: r.family_id ? String(r.family_id) : '',
            shdk: r.shdk,
            rt_id: r.rt_id ? String(r.rt_id) : '',
            jenis_kelamin: r.jenis_kelamin,
            tempat_lahir: r.tempat_lahir,
            tanggal_lahir: r.tanggal_lahir,
            agama: r.agama,
            pendidikan: r.pendidikan,
            pekerjaan: r.pekerjaan,
            status_kawin: r.status_kawin,
            golongan_darah: r.golongan_darah,
            kewarganegaraan: r.kewarganegaraan,
            nama_ayah: r.nama_ayah ?? '',
            nama_ibu: r.nama_ibu ?? '',
            alamat: r.alamat ?? '',
            telepon: r.telepon ?? '',
            status_penduduk: r.status_penduduk,
            catatan: r.catatan ?? '',
            foto: null,
        });
        setFormOpen(true);
    };

    const submitResident = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/kependudukan/penduduk/${editing.id}` : '/admin/kependudukan/penduduk';
        form.post(url, { forceFormData: true, onSuccess: () => setFormOpen(false) });
    };

    const openMutation = (r: ResidentItem) => {
        setMutItem(r);
        mutForm.clearErrors();
        mutForm.setData({
            resident_id: String(r.id),
            event_type: 'pindah',
            event_date: new Date().toISOString().slice(0, 10),
            death_cause: lookups.death_causes[0] ?? '',
            destination_address: '',
            notes: '',
        });
    };

    const submitMutation = (e: FormEvent) => {
        e.preventDefault();
        mutForm.post('/admin/kependudukan/mutasi/peristiwa', { onSuccess: () => setMutItem(null) });
    };

    return (
        <DashboardLayout title="Data Induk Penduduk">
            <Head title="Data Penduduk" />

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {[
                    { label: 'Penduduk Hidup', value: stats.total_hidup, color: 'text-primary' },
                    { label: 'Laki-laki', value: stats.laki_laki, color: 'text-foreground' },
                    { label: 'Perempuan', value: stats.perempuan, color: 'text-foreground' },
                    { label: 'Tidak Tetap', value: stats.tidak_tetap, color: 'text-amber-700' },
                    { label: 'Non-Aktif / Mutasi', value: stats.non_aktif, color: 'text-muted-foreground' },
                ].map((s) => (
                    <Card key={s.label}>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">{s.label}</p>
                            <p className={`mt-1 font-heading text-2xl font-bold ${s.color}`}>{s.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Action & Filter Bar */}
            <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" onClick={openCreate}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Tambah Penduduk
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setImportOpen(true)}>
                            <Upload className="h-4 w-4" aria-hidden="true" />
                            Impor CSV
                        </Button>
                        <Button asChild variant="outline">
                            <a href={exportUrl}>
                                <Download className="h-4 w-4" aria-hidden="true" />
                                Ekspor CSV
                            </a>
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search });
                    }}
                    className="flex flex-wrap items-center gap-2"
                >
                    <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input aria-label="Cari NIK, nama, atau nomor KK" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari NIK, Nama, No. KK..." className="pl-9" />
                    </div>
                    <Select aria-label="Filter status dasar penduduk" value={filters.status_dasar} onChange={(e) => applyFilter({ status_dasar: e.target.value })} className="w-auto min-w-[160px]">
                        <option value="hidup">Hidup (Aktif)</option>
                        <option value="all">Semua Status</option>
                        {lookups.status_dasar.filter((s) => s.value !== 'hidup').map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </Select>
                    <Select aria-label="Filter dusun penduduk" value={filters.dusun_id} onChange={(e) => applyFilter({ dusun_id: e.target.value })} className="w-auto min-w-[150px]">
                        <option value="">Semua Dusun</option>
                        {dusuns.map((d) => <option key={d.id} value={String(d.id)}>{d.nama}</option>)}
                    </Select>
                    <Select aria-label="Filter jenis kelamin penduduk" value={filters.jenis_kelamin} onChange={(e) => applyFilter({ jenis_kelamin: e.target.value })} className="w-auto min-w-[130px]">
                        <option value="">Semua JK</option>
                        {lookups.genders.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                    </Select>
                    <Button type="submit" variant="outline">Terapkan</Button>
                </form>
            </div>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Penduduk</TableHead>
                                <TableHead>No. KK &amp; SHDK</TableHead>
                                <TableHead>JK / Umur</TableHead>
                                <TableHead>Wilayah</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {residents.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Tidak ada data penduduk yang cocok.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                residents.data.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{r.nama}</p>
                                            <p className="font-mono text-xs text-muted-foreground">{r.nik}</p>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            <p className="font-mono text-foreground">{r.family?.no_kk || '-'}</p>
                                            <p className="text-muted-foreground">{r.shdk_label}</p>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {r.jenis_kelamin} &middot; {r.age ?? '-'} th
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{r.wilayah_label || '-'}</TableCell>
                                        <TableCell>
                                            <Badge variant={statusBadgeVariant(r.status_dasar)}>{r.status_dasar_label}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Button type="button" size="sm" variant="ghost" onClick={() => setDetailItem(r)} aria-label={`Detail ${r.nama}`}>
                                                    <Eye className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" onClick={() => openEdit(r)} aria-label={`Edit ${r.nama}`}>
                                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                                {r.status_dasar === 'hidup' ? (
                                                    <Button type="button" size="sm" variant="ghost" onClick={() => openMutation(r)} aria-label={`Catat mutasi ${r.nama}`}>
                                                        <Activity className="h-4 w-4 text-amber-700" aria-hidden="true" />
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => window.confirm(`Pulihkan status ${r.nama} menjadi Hidup?`) && router.post(`/admin/kependudukan/mutasi/${r.id}/pulihkan`)}
                                                        aria-label={`Pulihkan ${r.nama}`}
                                                    >
                                                        <RotateCcw className="h-4 w-4 text-success" aria-hidden="true" />
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive"
                                                    onClick={() => window.confirm(`Hapus permanen data ${r.nama}? (Untuk kematian/pindah gunakan menu Mutasi.)`) && router.delete(`/admin/kependudukan/penduduk/${r.id}`)}
                                                    aria-label={`Hapus ${r.nama}`}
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

            {residents.last_page > 1 && (
                <div className="flex flex-wrap justify-center gap-1.5">
                    {residents.links.map((link, i) => (
                        <Button
                            key={i}
                            size="sm"
                            variant={link.active ? 'default' : 'outline'}
                            disabled={!link.url}
                            onClick={() => link.url && router.visit(link.url)}
                        >
                            <span dangerouslySetInnerHTML={{ __html: link.label }} />
                        </Button>
                    ))}
                </div>
            )}

            {/* Form Add/Edit Penduduk */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent title={editing ? `Edit Penduduk: ${editing.nama}` : 'Tambah Penduduk Baru'} className="max-w-3xl">
                    <form onSubmit={submitResident} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="r_nik" required>NIK (16 digit)</FieldLabel>
                                <Input id="r_nik" inputMode="numeric" maxLength={16} value={form.data.nik} onChange={(e) => form.setData('nik', e.target.value)} />
                                <FieldError message={form.errors.nik} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_nama" required>Nama Lengkap</FieldLabel>
                                <Input id="r_nama" value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} />
                                <FieldError message={form.errors.nama} />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="r_fam">Kartu Keluarga (KK)</FieldLabel>
                                <Select id="r_fam" value={form.data.family_id} onChange={(e) => form.setData('family_id', e.target.value)}>
                                    <option value="">Belum masuk KK</option>
                                    {families.map((f) => <option key={f.id} value={String(f.id)}>{f.no_kk}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_shdk" required>SHDK</FieldLabel>
                                <Select id="r_shdk" value={form.data.shdk} onChange={(e) => form.setData('shdk', e.target.value)}>
                                    {lookups.shdk.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_rt">Wilayah RT/RW/Dusun</FieldLabel>
                                <Select id="r_rt" value={form.data.rt_id} onChange={(e) => form.setData('rt_id', e.target.value)}>
                                    <option value="">Pilih RT</option>
                                    {rts.map((rt) => <option key={rt.id} value={String(rt.id)}>{rt.label}</option>)}
                                </Select>
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="r_jk" required>Jenis Kelamin</FieldLabel>
                                <Select id="r_jk" value={form.data.jenis_kelamin} onChange={(e) => form.setData('jenis_kelamin', e.target.value)}>
                                    {lookups.genders.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_tmp" required>Tempat Lahir</FieldLabel>
                                <Input id="r_tmp" value={form.data.tempat_lahir} onChange={(e) => form.setData('tempat_lahir', e.target.value)} />
                                <FieldError message={form.errors.tempat_lahir} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_tgl" required>Tanggal Lahir</FieldLabel>
                                <Input id="r_tgl" type="date" value={form.data.tanggal_lahir} onChange={(e) => form.setData('tanggal_lahir', e.target.value)} />
                                <FieldError message={form.errors.tanggal_lahir} />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="r_agama">Agama</FieldLabel>
                                <Select id="r_agama" value={form.data.agama} onChange={(e) => form.setData('agama', e.target.value)}>
                                    {lookups.religions.map((a) => <option key={a} value={a}>{a}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_pend">Pendidikan</FieldLabel>
                                <Select id="r_pend" value={form.data.pendidikan} onChange={(e) => form.setData('pendidikan', e.target.value)}>
                                    {lookups.educations.map((p) => <option key={p} value={p}>{p}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_pek">Pekerjaan</FieldLabel>
                                <Select id="r_pek" value={form.data.pekerjaan} onChange={(e) => form.setData('pekerjaan', e.target.value)}>
                                    {lookups.occupations.map((p) => <option key={p} value={p}>{p}</option>)}
                                </Select>
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-4">
                            <Field>
                                <FieldLabel htmlFor="r_kawin">Status Kawin</FieldLabel>
                                <Select id="r_kawin" value={form.data.status_kawin} onChange={(e) => form.setData('status_kawin', e.target.value)}>
                                    {lookups.marital_statuses.map((m) => <option key={m} value={m}>{m}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_gol">Gol. Darah</FieldLabel>
                                <Select id="r_gol" value={form.data.golongan_darah} onChange={(e) => form.setData('golongan_darah', e.target.value)}>
                                    {lookups.blood_types.map((b) => <option key={b} value={b}>{b}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_wn">Kewarganegaraan</FieldLabel>
                                <Select id="r_wn" value={form.data.kewarganegaraan} onChange={(e) => form.setData('kewarganegaraan', e.target.value)}>
                                    {lookups.citizenships.map((c) => <option key={c} value={c}>{c}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_st">Status Kependudukan</FieldLabel>
                                <Select id="r_st" value={form.data.status_penduduk} onChange={(e) => form.setData('status_penduduk', e.target.value)}>
                                    {lookups.resident_types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                </Select>
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="r_ayah">Nama Ayah</FieldLabel>
                                <Input id="r_ayah" value={form.data.nama_ayah} onChange={(e) => form.setData('nama_ayah', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_ibu">Nama Ibu</FieldLabel>
                                <Input id="r_ibu" value={form.data.nama_ibu} onChange={(e) => form.setData('nama_ibu', e.target.value)} />
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="r_alamat">Alamat</FieldLabel>
                                <Input id="r_alamat" value={form.data.alamat} onChange={(e) => form.setData('alamat', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="r_telp">Telepon / WhatsApp</FieldLabel>
                                <Input id="r_telp" value={form.data.telepon} onChange={(e) => form.setData('telepon', e.target.value)} />
                            </Field>
                        </div>

                        <Field>
                            <FieldLabel htmlFor="r_foto">Foto (Opsional)</FieldLabel>
                            <input
                                id="r_foto"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('foto', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                        </Field>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan Penduduk</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Detail & Riwayat */}
            <Dialog open={detailItem !== null} onOpenChange={(o) => !o && setDetailItem(null)}>
                <DialogContent title={detailItem?.nama ?? ''} description={detailItem ? `NIK: ${detailItem.nik}` : ''} className="max-w-xl">
                    {detailItem && (
                        <div className="space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-4">
                                <div><span className="text-xs text-muted-foreground">No. KK</span><p className="font-mono font-medium">{detailItem.family?.no_kk || '-'}</p></div>
                                <div><span className="text-xs text-muted-foreground">SHDK</span><p className="font-medium">{detailItem.shdk_label}</p></div>
                                <div><span className="text-xs text-muted-foreground">TTL</span><p>{detailItem.tempat_lahir}, {formatDateId(detailItem.tanggal_lahir)} ({detailItem.age} th)</p></div>
                                <div><span className="text-xs text-muted-foreground">Status Dasar</span><p><Badge variant={statusBadgeVariant(detailItem.status_dasar)}>{detailItem.status_dasar_label}</Badge></p></div>
                                <div><span className="text-xs text-muted-foreground">Agama</span><p>{detailItem.agama}</p></div>
                                <div><span className="text-xs text-muted-foreground">Pendidikan</span><p>{detailItem.pendidikan}</p></div>
                                <div><span className="text-xs text-muted-foreground">Pekerjaan</span><p>{detailItem.pekerjaan}</p></div>
                                <div><span className="text-xs text-muted-foreground">Status Kawin</span><p>{detailItem.status_kawin}</p></div>
                                <div className="col-span-2"><span className="text-xs text-muted-foreground">Wilayah</span><p>{detailItem.wilayah_label || '-'}</p></div>
                            </div>

                            <div>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Riwayat Peristiwa</p>
                                {(detailItem.events?.length ?? 0) === 0 ? (
                                    <p className="text-xs text-muted-foreground">Belum ada catatan peristiwa.</p>
                                ) : (
                                    <ul className="space-y-2">
                                        {detailItem.events?.map((ev) => (
                                            <li key={ev.id} className="rounded-lg border border-border px-3 py-2 text-xs">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-semibold text-foreground">{ev.event_label}</span>
                                                    <span className="text-muted-foreground">{formatDateId(ev.event_date)}</span>
                                                </div>
                                                {ev.notes && <p className="mt-0.5 text-muted-foreground">{ev.notes}</p>}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Quick Mutation Dialog */}
            <Dialog open={mutItem !== null} onOpenChange={(o) => !o && setMutItem(null)}>
                <DialogContent title={mutItem ? `Catat Mutasi: ${mutItem.nama}` : ''}>
                    {mutItem && (
                        <form onSubmit={submitMutation} className="space-y-4">
                            <Field>
                                <FieldLabel htmlFor="qm_type" required>Jenis Peristiwa</FieldLabel>
                                <Select id="qm_type" value={mutForm.data.event_type} onChange={(e) => mutForm.setData('event_type', e.target.value)}>
                                    <option value="mati">Meninggal Dunia</option>
                                    <option value="pindah">Pindah Keluar</option>
                                    <option value="hilang">Hilang</option>
                                    <option value="pergi">Tidak Tetap Pergi</option>
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="qm_date" required>Tanggal Peristiwa</FieldLabel>
                                <Input id="qm_date" type="date" value={mutForm.data.event_date} onChange={(e) => mutForm.setData('event_date', e.target.value)} />
                            </Field>
                            {mutForm.data.event_type === 'mati' && (
                                <Field>
                                    <FieldLabel htmlFor="qm_cause">Penyebab Kematian</FieldLabel>
                                    <Select id="qm_cause" value={mutForm.data.death_cause} onChange={(e) => mutForm.setData('death_cause', e.target.value)}>
                                        {lookups.death_causes.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </Select>
                                </Field>
                            )}
                            {mutForm.data.event_type === 'pindah' && (
                                <Field>
                                    <FieldLabel htmlFor="qm_dest">Alamat Tujuan Pindah</FieldLabel>
                                    <Input id="qm_dest" value={mutForm.data.destination_address} onChange={(e) => mutForm.setData('destination_address', e.target.value)} />
                                </Field>
                            )}
                            <Field>
                                <FieldLabel htmlFor="qm_notes">Catatan</FieldLabel>
                                <Textarea id="qm_notes" rows={2} value={mutForm.data.notes} onChange={(e) => mutForm.setData('notes', e.target.value)} />
                            </Field>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setMutItem(null)}>Batal</Button>
                                <Button type="submit" disabled={mutForm.processing}>Simpan Mutasi</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Import CSV Dialog */}
            <Dialog open={importOpen} onOpenChange={setImportOpen}>
                <DialogContent title="Impor Data Penduduk (CSV)" description="Unggah file CSV sesuai format template.">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            importForm.post('/admin/kependudukan/penduduk/impor', {
                                forceFormData: true,
                                onSuccess: () => {
                                    setImportOpen(false);
                                    importForm.reset();
                                },
                            });
                        }}
                        className="space-y-4"
                    >
                        <Button asChild variant="outline" size="sm">
                            <a href="/admin/kependudukan/penduduk/template-impor">
                                <Download className="h-4 w-4" aria-hidden="true" />
                                Unduh Template CSV
                            </a>
                        </Button>
                        <Field>
                            <FieldLabel htmlFor="csv_file" required>Berkas CSV</FieldLabel>
                            <input
                                id="csv_file"
                                type="file"
                                accept=".csv,text/csv"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => importForm.setData('file', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldHint>Baris dengan NIK valid 16 digit akan dibuat/diperbarui; No. KK otomatis dibuat jika belum ada.</FieldHint>
                            <FieldError message={importForm.errors.file} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setImportOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={importForm.processing}>Proses Impor</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
