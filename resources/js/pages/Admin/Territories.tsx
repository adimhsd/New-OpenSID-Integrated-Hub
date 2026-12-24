import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { DusunItem, RtItem, RwItem } from '@/types';

type ModalState =
    | null
    | { kind: 'dusun'; item?: DusunItem }
    | { kind: 'rw'; dusunId: number; dusunNama: string; item?: RwItem }
    | { kind: 'rt'; rwId: number; rwLabel: string; item?: RtItem };

export default function Territories({ dusuns }: { dusuns: DusunItem[] }) {
    const [modal, setModal] = React.useState<ModalState>(null);

    const dusunForm = useForm({ nama: '', kepala_dusun_nama: '', urut: '1', keterangan: '' });
    const rwForm = useForm({ dusun_id: '', nomor: '', ketua_rw_nama: '', urut: '1' });
    const rtForm = useForm({ rw_id: '', nomor: '', ketua_rt_nama: '', urut: '1' });

    const openDusun = (item?: DusunItem) => {
        dusunForm.clearErrors();
        dusunForm.setData({
            nama: item?.nama ?? '',
            kepala_dusun_nama: item?.kepala_dusun_nama ?? '',
            urut: String(item?.urut ?? dusuns.length + 1),
            keterangan: item?.keterangan ?? '',
        });
        setModal({ kind: 'dusun', item });
    };

    const openRw = (dusun: DusunItem, item?: RwItem) => {
        rwForm.clearErrors();
        rwForm.setData({
            dusun_id: String(dusun.id),
            nomor: item?.nomor ?? '',
            ketua_rw_nama: item?.ketua_rw_nama ?? '',
            urut: String(item?.urut ?? dusun.rws.length + 1),
        });
        setModal({ kind: 'rw', dusunId: dusun.id, dusunNama: dusun.nama, item });
    };

    const openRt = (dusunNama: string, rw: RwItem, item?: RtItem) => {
        rtForm.clearErrors();
        rtForm.setData({
            rw_id: String(rw.id),
            nomor: item?.nomor ?? '',
            ketua_rt_nama: item?.ketua_rt_nama ?? '',
            urut: String(item?.urut ?? rw.rts.length + 1),
        });
        setModal({ kind: 'rt', rwId: rw.id, rwLabel: `${dusunNama} / RW ${rw.nomor}`, item });
    };

    const submitDusun = (e: FormEvent) => {
        e.preventDefault();
        if (modal?.kind !== 'dusun') return;
        const onSuccess = () => setModal(null);
        if (modal.item) {
            dusunForm.put(`/admin/wilayah/dusun/${modal.item.id}`, { onSuccess });
        } else {
            dusunForm.post('/admin/wilayah/dusun', { onSuccess });
        }
    };

    const submitRw = (e: FormEvent) => {
        e.preventDefault();
        if (modal?.kind !== 'rw') return;
        const onSuccess = () => setModal(null);
        if (modal.item) {
            rwForm.put(`/admin/wilayah/rw/${modal.item.id}`, { onSuccess });
        } else {
            rwForm.post('/admin/wilayah/rw', { onSuccess });
        }
    };

    const submitRt = (e: FormEvent) => {
        e.preventDefault();
        if (modal?.kind !== 'rt') return;
        const onSuccess = () => setModal(null);
        if (modal.item) {
            rtForm.put(`/admin/wilayah/rt/${modal.item.id}`, { onSuccess });
        } else {
            rtForm.post('/admin/wilayah/rt', { onSuccess });
        }
    };

    const confirmDelete = (label: string, url: string) => {
        if (window.confirm(`Hapus ${label}?`)) {
            router.delete(url);
        }
    };

    return (
        <DashboardLayout title="Wilayah Administratif (Dusun / RW / RT)">
            <Head title="Kelola Wilayah Desa" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                    Struktur wilayah ternormalisasi (Dusun &rarr; RW &rarr; RT) sebagai fondasi kependudukan, surat, dan pemetaan UMKM.
                </p>
                <Button type="button" onClick={() => openDusun()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Dusun
                </Button>
            </div>

            {dusuns.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center text-sm text-muted-foreground">
                        Belum ada data dusun. Klik &ldquo;Tambah Dusun&rdquo; untuk mulai menyusun wilayah desa.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {dusuns.map((dusun) => (
                        <Card key={dusun.id}>
                            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle>{dusun.nama}</CardTitle>
                                        <Badge variant="secondary">{dusun.rws_count} RW</Badge>
                                        <Badge variant="default">{dusun.rts_count} RT</Badge>
                                    </div>
                                    <CardDescription className="mt-1">
                                        Kepala Dusun: {dusun.kepala_dusun_nama || '-'}
                                    </CardDescription>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Button type="button" size="sm" onClick={() => openRw(dusun)}>
                                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                        Tambah RW
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openDusun(dusun)}
                                        aria-label={`Edit ${dusun.nama}`}
                                    >
                                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="text-destructive hover:bg-red-50"
                                        onClick={() => confirmDelete(dusun.nama, `/admin/wilayah/dusun/${dusun.id}`)}
                                        aria-label={`Hapus ${dusun.nama}`}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-3">
                                {dusun.rws.length === 0 ? (
                                    <p className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                                        Belum ada RW di {dusun.nama}.
                                    </p>
                                ) : (
                                    dusun.rws.map((rw) => (
                                        <div key={rw.id} className="rounded-lg border border-border bg-muted/30 p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-semibold text-foreground">
                                                        RW {rw.nomor}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Ketua RW: {rw.ketua_rw_nama || '-'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Button type="button" size="sm" variant="outline" onClick={() => openRt(dusun.nama, rw)}>
                                                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                        Tambah RT
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => openRw(dusun, rw)}
                                                        aria-label={`Edit RW ${rw.nomor}`}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive hover:bg-red-50"
                                                        onClick={() => confirmDelete(`RW ${rw.nomor}`, `/admin/wilayah/rw/${rw.id}`)}
                                                        aria-label={`Hapus RW ${rw.nomor}`}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {rw.rts.length === 0 ? (
                                                    <span className="text-xs text-muted-foreground">Belum ada RT.</span>
                                                ) : (
                                                    rw.rts.map((rt) => (
                                                        <div
                                                            key={rt.id}
                                                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs"
                                                        >
                                                            <span className="font-semibold text-foreground">RT {rt.nomor}</span>
                                                            {rt.ketua_rt_nama && (
                                                                <span className="hidden text-muted-foreground sm:inline">
                                                                    ({rt.ketua_rt_nama})
                                                                </span>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => openRt(dusun.nama, rw, rt)}
                                                                className="cursor-pointer text-muted-foreground hover:text-primary"
                                                                aria-label={`Edit RT ${rt.nomor}`}
                                                            >
                                                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => confirmDelete(`RT ${rt.nomor}`, `/admin/wilayah/rt/${rt.id}`)}
                                                                className="cursor-pointer text-muted-foreground hover:text-destructive"
                                                                aria-label={`Hapus RT ${rt.nomor}`}
                                                            >
                                                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                                            </button>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Modal Dusun */}
            <Dialog open={modal?.kind === 'dusun'} onOpenChange={(open) => !open && setModal(null)}>
                <DialogContent title={modal?.kind === 'dusun' && modal.item ? 'Edit Dusun' : 'Tambah Dusun'}>
                    <form onSubmit={submitDusun} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="dusun_nama" required>Nama Dusun</FieldLabel>
                            <Input id="dusun_nama" value={dusunForm.data.nama} onChange={(e) => dusunForm.setData('nama', e.target.value)} />
                            <FieldError message={dusunForm.errors.nama} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="kepala_dusun_nama">Nama Kepala Dusun</FieldLabel>
                            <Input id="kepala_dusun_nama" value={dusunForm.data.kepala_dusun_nama} onChange={(e) => dusunForm.setData('kepala_dusun_nama', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="dusun_urut">Urutan Tampil</FieldLabel>
                            <Input id="dusun_urut" type="number" min={1} value={dusunForm.data.urut} onChange={(e) => dusunForm.setData('urut', e.target.value)} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setModal(null)}>Batal</Button>
                            <Button type="submit" disabled={dusunForm.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal RW */}
            <Dialog open={modal?.kind === 'rw'} onOpenChange={(open) => !open && setModal(null)}>
                <DialogContent
                    title={modal?.kind === 'rw' && modal.item ? 'Edit RW' : 'Tambah RW'}
                    description={modal?.kind === 'rw' ? `Wilayah: ${modal.dusunNama}` : undefined}
                >
                    <form onSubmit={submitRw} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="rw_nomor" required>Nomor RW</FieldLabel>
                            <Input id="rw_nomor" placeholder="001" value={rwForm.data.nomor} onChange={(e) => rwForm.setData('nomor', e.target.value)} />
                            <FieldError message={rwForm.errors.nomor} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="ketua_rw_nama">Nama Ketua RW</FieldLabel>
                            <Input id="ketua_rw_nama" value={rwForm.data.ketua_rw_nama} onChange={(e) => rwForm.setData('ketua_rw_nama', e.target.value)} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setModal(null)}>Batal</Button>
                            <Button type="submit" disabled={rwForm.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal RT */}
            <Dialog open={modal?.kind === 'rt'} onOpenChange={(open) => !open && setModal(null)}>
                <DialogContent
                    title={modal?.kind === 'rt' && modal.item ? 'Edit RT' : 'Tambah RT'}
                    description={modal?.kind === 'rt' ? `Wilayah: ${modal.rwLabel}` : undefined}
                >
                    <form onSubmit={submitRt} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="rt_nomor" required>Nomor RT</FieldLabel>
                            <Input id="rt_nomor" placeholder="001" value={rtForm.data.nomor} onChange={(e) => rtForm.setData('nomor', e.target.value)} />
                            <FieldError message={rtForm.errors.nomor} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="ketua_rt_nama">Nama Ketua RT</FieldLabel>
                            <Input id="ketua_rt_nama" value={rtForm.data.ketua_rt_nama} onChange={(e) => rtForm.setData('ketua_rt_nama', e.target.value)} />
                        </Field>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setModal(null)}>Batal</Button>
                            <Button type="submit" disabled={rtForm.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
