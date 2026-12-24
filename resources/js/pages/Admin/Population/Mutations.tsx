import { Head, router, useForm } from '@inertiajs/react';
import { Activity, Baby, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { formatDateId, type MonthlyPopulationReportType, type Paginated, type PopulationLookupsType, type ResidentEventItem, type RtOptionItem } from '@/types';

const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function Mutations({
    events,
    stats,
    livingResidents,
    families,
    rts,
    lookups,
    monthlyReport,
    filters,
}: {
    events: Paginated<ResidentEventItem>;
    stats: { lahir: number; masuk: number; mati: number; pindah: number; pecah_kk: number };
    livingResidents: Array<{ id: number; nik: string; nama: string; family_id: number | null; shdk: string }>;
    families: Array<{ id: number; no_kk: string; rt_id: number | null; alamat: string | null }>;
    rts: RtOptionItem[];
    lookups: PopulationLookupsType;
    monthlyReport: MonthlyPopulationReportType;
    filters: { event_type: string; search: string; tahun: number; bulan: number };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [birthOpen, setBirthOpen] = React.useState(false);
    const [eventOpen, setEventOpen] = React.useState(false);

    const birthForm = useForm({
        event_type: 'lahir',
        nik: '',
        nama: '',
        family_id: families[0] ? String(families[0].id) : '',
        shdk: 'anak',
        rt_id: rts[0] ? String(rts[0].id) : '',
        jenis_kelamin: 'L',
        tempat_lahir: 'Kuningan',
        tanggal_lahir: new Date().toISOString().slice(0, 10),
        agama: 'ISLAM',
        pendidikan: 'TIDAK/BELUM SEKOLAH',
        pekerjaan: 'BELUM/TIDAK BEKERJA',
        status_kawin: 'BELUM KAWIN',
        nama_ayah: '',
        nama_ibu: '',
        event_date: new Date().toISOString().slice(0, 10),
        origin_address: '',
        notes: '',
    });

    const eventForm = useForm({
        resident_id: livingResidents[0] ? String(livingResidents[0].id) : '',
        event_type: 'mati',
        event_date: new Date().toISOString().slice(0, 10),
        death_cause: lookups.death_causes[0] ?? '',
        destination_address: '',
        notes: '',
    });

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, search, ...next };
        router.get('/admin/kependudukan/mutasi', {
            event_type: merged.event_type || undefined,
            search: merged.search || undefined,
            tahun: merged.tahun || undefined,
            bulan: merged.bulan || undefined,
        }, { preserveState: true, replace: true });
    };

    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from(new Set([filters.tahun, currentYear, currentYear - 1, currentYear - 2])).sort((a, b) => b - a);

    const submitBirth = (e: FormEvent) => {
        e.preventDefault();
        birthForm.post('/admin/kependudukan/mutasi/penduduk-baru', { onSuccess: () => setBirthOpen(false) });
    };

    const submitEvent = (e: FormEvent) => {
        e.preventDefault();
        eventForm.post('/admin/kependudukan/mutasi/peristiwa', { onSuccess: () => setEventOpen(false) });
    };

    return (
        <DashboardLayout title="Mutasi & Peristiwa Penduduk">
            <Head title="Mutasi Penduduk" />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {[
                    { label: 'Lahir', value: stats.lahir },
                    { label: 'Pindah Masuk', value: stats.masuk },
                    { label: 'Meninggal', value: stats.mati },
                    { label: 'Pindah Keluar', value: stats.pindah },
                    { label: 'Pecah KK', value: stats.pecah_kk },
                ].map((s) => (
                    <Card key={s.label}>
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">{s.label}</p>
                            <p className="mt-1 font-heading text-2xl font-bold text-primary">{s.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter({ search });
                    }}
                    className="flex flex-wrap items-center gap-2"
                >
                    <div className="relative min-w-[200px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input aria-label="Cari nama atau NIK penduduk" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama / NIK..." className="pl-9" />
                    </div>
                    <Select aria-label="Filter jenis peristiwa mutasi" value={filters.event_type} onChange={(e) => applyFilter({ event_type: e.target.value })} className="w-auto min-w-[170px]">
                        <option value="">Semua Peristiwa</option>
                        {lookups.event_types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </Select>
                    <Button type="submit" variant="outline">Filter</Button>
                </form>

                <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => setBirthOpen(true)}><Baby className="h-4 w-4" aria-hidden="true" />Catat Lahir / Masuk</Button>
                    <Button type="button" variant="outline" onClick={() => setEventOpen(true)}><Activity className="h-4 w-4" aria-hidden="true" />Catat Mati / Pindah</Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Peristiwa</TableHead>
                                <TableHead>Penduduk</TableHead>
                                <TableHead>KK / Keterangan</TableHead>
                                <TableHead>Dicatat Oleh</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {events.data.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada catatan peristiwa.</TableCell></TableRow>
                            ) : (
                                events.data.map((ev) => (
                                    <TableRow key={ev.id}>
                                        <TableCell className="text-xs whitespace-nowrap">{formatDateId(ev.event_date)}</TableCell>
                                        <TableCell>
                                            <Badge variant={ev.event_type === 'mati' ? 'destructive' : ['lahir', 'masuk', 'kembali_hidup'].includes(ev.event_type) ? 'success' : 'warning'}>
                                                {ev.event_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{ev.resident?.nama || '-'}</p>
                                            <p className="font-mono text-xs text-muted-foreground">{ev.resident?.nik || ''}</p>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {ev.family?.no_kk && <p className="font-mono">KK: {ev.family.no_kk}{ev.target_family ? ` → ${ev.target_family.no_kk}` : ''}</p>}
                                            {ev.death_cause && <p>Penyebab: {ev.death_cause}</p>}
                                            {ev.destination_address && <p>Alamat: {ev.destination_address}</p>}
                                            {ev.notes && <p>{ev.notes}</p>}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{ev.recorder?.name || 'Sistem'}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-lg">
                            Laporan Bulanan Kependudukan — {MONTHS_ID[monthlyReport.month - 1]} {monthlyReport.year}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary">KK Laki-laki: {monthlyReport.active_families.kk_l}</Badge>
                            <Badge variant="secondary">KK Perempuan: {monthlyReport.active_families.kk_p}</Badge>
                            <Badge variant="default">Total KK Aktif: {monthlyReport.active_families.total}</Badge>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            aria-label="Pilih bulan laporan"
                            value={String(filters.bulan)}
                            onChange={(e) => applyFilter({ bulan: Number(e.target.value) })}
                            className="w-auto min-w-[140px]"
                        >
                            {MONTHS_ID.map((label, idx) => (
                                <option key={label} value={String(idx + 1)}>{label}</option>
                            ))}
                        </Select>
                        <Select
                            aria-label="Pilih tahun laporan"
                            value={String(filters.tahun)}
                            onChange={(e) => applyFilter({ tahun: Number(e.target.value) })}
                            className="w-auto min-w-[100px]"
                        >
                            {yearOptions.map((y) => (
                                <option key={y} value={String(y)}>{y}</option>
                            ))}
                        </Select>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <caption className="sr-only">Rekapitulasi mutasi kependudukan bulanan setara OpenSID</caption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Perincian</TableHead>
                                <TableHead className="text-right">WNI L</TableHead>
                                <TableHead className="text-right">WNI P</TableHead>
                                <TableHead className="text-right">WNA L</TableHead>
                                <TableHead className="text-right">WNA P</TableHead>
                                <TableHead className="text-right">Jumlah L</TableHead>
                                <TableHead className="text-right">Jumlah P</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {monthlyReport.rows.map((row) => (
                                <TableRow key={row.key} className={row.key === 'awal' || row.key === 'akhir' ? 'bg-muted/40 font-semibold' : undefined}>
                                    <TableCell>{row.label}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.wni_l}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.wni_p}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.wna_l}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.wna_p}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.total_l}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.total_p}</TableCell>
                                    <TableCell className="text-right tabular-nums">{row.total}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Dialog Lahir / Masuk */}
            <Dialog open={birthOpen} onOpenChange={setBirthOpen}>
                <DialogContent title="Catat Kelahiran / Pendatang Masuk" className="max-w-2xl">
                    <form onSubmit={submitBirth} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="b_type" required>Jenis Peristiwa</FieldLabel>
                                <Select id="b_type" value={birthForm.data.event_type} onChange={(e) => birthForm.setData('event_type', e.target.value)}>
                                    <option value="lahir">Baru Lahir</option>
                                    <option value="masuk">Pindah Masuk</option>
                                </Select>
                            </Field>
                            <Field><FieldLabel htmlFor="b_edate" required>Tanggal Peristiwa</FieldLabel><Input id="b_edate" type="date" value={birthForm.data.event_date} onChange={(e) => birthForm.setData('event_date', e.target.value)} /></Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field><FieldLabel htmlFor="b_nik" required>NIK (16 digit)</FieldLabel><Input id="b_nik" inputMode="numeric" maxLength={16} value={birthForm.data.nik} onChange={(e) => birthForm.setData('nik', e.target.value)} /><FieldError message={birthForm.errors.nik} /></Field>
                            <Field><FieldLabel htmlFor="b_nama" required>Nama Lengkap</FieldLabel><Input id="b_nama" value={birthForm.data.nama} onChange={(e) => birthForm.setData('nama', e.target.value)} /><FieldError message={birthForm.errors.nama} /></Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="b_fam">Masuk ke KK</FieldLabel>
                                <Select id="b_fam" value={birthForm.data.family_id} onChange={(e) => birthForm.setData('family_id', e.target.value)}>
                                    <option value="">Belum masuk KK</option>
                                    {families.map((f) => <option key={f.id} value={String(f.id)}>{f.no_kk}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="b_shdk" required>SHDK</FieldLabel>
                                <Select id="b_shdk" value={birthForm.data.shdk} onChange={(e) => birthForm.setData('shdk', e.target.value)}>
                                    {lookups.shdk.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </Select>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="b_jk" required>JK</FieldLabel>
                                <Select id="b_jk" value={birthForm.data.jenis_kelamin} onChange={(e) => birthForm.setData('jenis_kelamin', e.target.value)}>
                                    {lookups.genders.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                                </Select>
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field><FieldLabel htmlFor="b_tmp" required>Tempat Lahir</FieldLabel><Input id="b_tmp" value={birthForm.data.tempat_lahir} onChange={(e) => birthForm.setData('tempat_lahir', e.target.value)} /></Field>
                            <Field><FieldLabel htmlFor="b_tgl" required>Tanggal Lahir</FieldLabel><Input id="b_tgl" type="date" value={birthForm.data.tanggal_lahir} onChange={(e) => birthForm.setData('tanggal_lahir', e.target.value)} /></Field>
                        </div>
                        <Field><FieldLabel htmlFor="b_notes">Catatan</FieldLabel><Textarea id="b_notes" rows={2} value={birthForm.data.notes} onChange={(e) => birthForm.setData('notes', e.target.value)} /></Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setBirthOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={birthForm.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Dialog Mati / Pindah / Hilang / Pergi */}
            <Dialog open={eventOpen} onOpenChange={setEventOpen}>
                <DialogContent title="Catat Peristiwa Mutasi">
                    <form onSubmit={submitEvent} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="e_res" required>Penduduk</FieldLabel>
                            <Select id="e_res" value={eventForm.data.resident_id} onChange={(e) => eventForm.setData('resident_id', e.target.value)}>
                                {livingResidents.map((r) => <option key={r.id} value={String(r.id)}>{r.nama} ({r.nik})</option>)}
                            </Select>
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="e_type" required>Peristiwa</FieldLabel>
                                <Select id="e_type" value={eventForm.data.event_type} onChange={(e) => eventForm.setData('event_type', e.target.value)}>
                                    <option value="mati">Meninggal Dunia</option>
                                    <option value="pindah">Pindah Keluar</option>
                                    <option value="hilang">Hilang</option>
                                    <option value="pergi">Tidak Tetap Pergi</option>
                                </Select>
                            </Field>
                            <Field><FieldLabel htmlFor="e_date" required>Tanggal</FieldLabel><Input id="e_date" type="date" value={eventForm.data.event_date} onChange={(e) => eventForm.setData('event_date', e.target.value)} /></Field>
                        </div>
                        {eventForm.data.event_type === 'mati' && (
                            <Field>
                                <FieldLabel htmlFor="e_cause">Penyebab Kematian</FieldLabel>
                                <Select id="e_cause" value={eventForm.data.death_cause} onChange={(e) => eventForm.setData('death_cause', e.target.value)}>
                                    {lookups.death_causes.map((c) => <option key={c} value={c}>{c}</option>)}
                                </Select>
                            </Field>
                        )}
                        {eventForm.data.event_type === 'pindah' && (
                            <Field><FieldLabel htmlFor="e_dest">Alamat Tujuan</FieldLabel><Input id="e_dest" value={eventForm.data.destination_address} onChange={(e) => eventForm.setData('destination_address', e.target.value)} /></Field>
                        )}
                        <Field><FieldLabel htmlFor="e_notes">Catatan</FieldLabel><Textarea id="e_notes" rows={2} value={eventForm.data.notes} onChange={(e) => eventForm.setData('notes', e.target.value)} /></Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setEventOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={eventForm.processing}>Simpan Mutasi</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
