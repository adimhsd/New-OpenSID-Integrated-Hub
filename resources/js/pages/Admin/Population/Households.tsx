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
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { HouseholdItem, Paginated, RoleOption, RtOptionItem } from '@/types';

export default function Households({
    households,
    rts,
    candidates,
    relations,
}: {
    households: Paginated<HouseholdItem>;
    rts: RtOptionItem[];
    candidates: Array<{ id: number; nik: string; nama: string }>;
    relations: RoleOption[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<HouseholdItem | null>(null);
    const [detail, setDetail] = React.useState<HouseholdItem | null>(null);

    const form = useForm({ no_rtm: '', rt_id: '', alamat: '', bdt_number: '', kepala_rtm_id: '' });
    const memberForm = useForm({ resident_id: '', rtm_hubungan: 'anggota' });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ no_rtm: '', rt_id: rts[0] ? String(rts[0].id) : '', alamat: '', bdt_number: '', kepala_rtm_id: '' });
        setOpen(true);
    };

    const openEdit = (item: HouseholdItem) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            no_rtm: item.no_rtm,
            rt_id: item.rt_id ? String(item.rt_id) : '',
            alamat: item.alamat ?? '',
            bdt_number: item.bdt_number ?? '',
            kepala_rtm_id: item.kepala_rtm_id ? String(item.kepala_rtm_id) : '',
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setOpen(false);
        if (editing) {
            form.put(`/admin/kependudukan/rumah-tangga/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/kependudukan/rumah-tangga', { onSuccess });
        }
    };

    const currentDetail = detail ? households.data.find((h) => h.id === detail.id) ?? detail : null;

    return (
        <DashboardLayout title="Rumah Tangga (RTM)">
            <Head title="Rumah Tangga" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">Pengelompokan rumah tangga lintas KK (digunakan sebagai sasaran bantuan pada Milestone 5).</p>
                <Button type="button" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Tambah RTM</Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>No. RTM</TableHead>
                                <TableHead>Kepala Rumah Tangga</TableHead>
                                <TableHead>No. BDT/DTKS</TableHead>
                                <TableHead>Anggota</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {households.data.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada data RTM.</TableCell></TableRow>
                            ) : (
                                households.data.map((h) => (
                                    <TableRow key={h.id}>
                                        <TableCell className="font-mono font-semibold text-primary">{h.no_rtm}</TableCell>
                                        <TableCell>{h.kepala_rumah_tangga?.nama || '-'}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{h.bdt_number || '-'}</TableCell>
                                        <TableCell><Badge variant="default">{h.living_members_count ?? 0} jiwa</Badge></TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="outline" onClick={() => setDetail(h)}><Users className="h-3.5 w-3.5" aria-hidden="true" />Anggota</Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit RTM ${h.no_rtm}`} onClick={() => openEdit(h)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus RTM ${h.no_rtm}`} className="text-destructive" onClick={() => window.confirm(`Hapus RTM ${h.no_rtm}?`) && router.delete(`/admin/kependudukan/rumah-tangga/${h.id}`)}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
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
                <DialogContent title={editing ? 'Edit RTM' : 'Tambah RTM'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field><FieldLabel htmlFor="h_no" required>Nomor RTM</FieldLabel><Input id="h_no" value={form.data.no_rtm} onChange={(e) => form.setData('no_rtm', e.target.value)} /><FieldError message={form.errors.no_rtm} /></Field>
                        <Field><FieldLabel htmlFor="h_bdt">Nomor BDT / DTKS</FieldLabel><Input id="h_bdt" value={form.data.bdt_number} onChange={(e) => form.setData('bdt_number', e.target.value)} /></Field>
                        <Field>
                            <FieldLabel htmlFor="h_rt">Wilayah RT</FieldLabel>
                            <Select id="h_rt" value={form.data.rt_id} onChange={(e) => form.setData('rt_id', e.target.value)}>
                                <option value="">Pilih RT</option>
                                {rts.map((rt) => <option key={rt.id} value={String(rt.id)}>{rt.label}</option>)}
                            </Select>
                        </Field>
                        <Field><FieldLabel htmlFor="h_addr">Alamat</FieldLabel><Input id="h_addr" value={form.data.alamat} onChange={(e) => form.setData('alamat', e.target.value)} /></Field>
                        <Field>
                            <FieldLabel htmlFor="h_head">Kepala Rumah Tangga</FieldLabel>
                            <Select id="h_head" value={form.data.kepala_rtm_id} onChange={(e) => form.setData('kepala_rtm_id', e.target.value)}>
                                <option value="">Pilih nanti</option>
                                {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama} ({c.nik})</option>)}
                            </Select>
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={currentDetail !== null} onOpenChange={(o) => !o && setDetail(null)}>
                <DialogContent title={currentDetail ? `Anggota ${currentDetail.no_rtm}` : ''} className="max-w-xl">
                    {currentDetail && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                {(currentDetail.members ?? []).map((m) => (
                                    <div key={m.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                                        <div><p className="font-medium">{m.nama}</p><p className="text-xs text-muted-foreground">{m.nik} &middot; {m.rtm_hubungan}</p></div>
                                        <Button type="button" size="sm" variant="ghost" aria-label={`Lepas ${m.nama} dari RTM`} className="text-destructive" onClick={() => router.delete(`/admin/kependudukan/rumah-tangga/${currentDetail.id}/anggota/${m.id}`, { preserveScroll: true })}><UserMinus className="h-4 w-4" aria-hidden="true" /></Button>
                                    </div>
                                ))}
                            </div>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    memberForm.post(`/admin/kependudukan/rumah-tangga/${currentDetail.id}/anggota`, { preserveScroll: true, onSuccess: () => memberForm.reset('resident_id') });
                                }}
                                className="flex flex-wrap items-end gap-2 border-t border-border pt-3"
                            >
                                <Field className="min-w-[180px] flex-1">
                                    <FieldLabel htmlFor="hm_res">Penduduk</FieldLabel>
                                    <Select id="hm_res" value={memberForm.data.resident_id} onChange={(e) => memberForm.setData('resident_id', e.target.value)}>
                                        <option value="">Pilih Penduduk</option>
                                        {candidates.map((c) => <option key={c.id} value={String(c.id)}>{c.nama}</option>)}
                                    </Select>
                                </Field>
                                <Field className="w-40">
                                    <FieldLabel htmlFor="hm_rel">Hubungan</FieldLabel>
                                    <Select id="hm_rel" value={memberForm.data.rtm_hubungan} onChange={(e) => memberForm.setData('rtm_hubungan', e.target.value)}>
                                        {relations.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                                    </Select>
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
