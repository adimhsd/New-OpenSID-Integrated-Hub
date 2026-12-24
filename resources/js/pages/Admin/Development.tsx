import { Head, router, useForm } from '@inertiajs/react';
import { Camera, Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { ProgressBar } from '@/components/charts/BarList';
import { LeafletMap } from '@/components/map/LeafletMap';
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
import { formatDateId, formatRupiah, type DevelopmentProjectItem, type Paginated } from '@/types';

type ProjectForm = {
    name: string;
    description: string;
    dusun_id: string;
    location: string;
    year: number;
    budget_source: string;
    budget: string;
    volume: string;
    implementer: string;
    start_date: string;
    end_date: string;
    progress: number;
    latitude: string;
    longitude: string;
    is_published: boolean;
};

export default function Development({
    projects,
    dusuns,
    budgetSources,
    center,
}: {
    projects: Paginated<DevelopmentProjectItem>;
    dusuns: Array<{ id: number; nama: string }>;
    budgetSources: string[];
    center: [number, number];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<DevelopmentProjectItem | null>(null);
    const [photoProject, setPhotoProject] = React.useState<DevelopmentProjectItem | null>(null);

    const empty: ProjectForm = {
        name: '', description: '', dusun_id: '', location: '', year: new Date().getFullYear(), budget_source: budgetSources[0] ?? '',
        budget: '', volume: '', implementer: '', start_date: '', end_date: '', progress: 0, latitude: '', longitude: '', is_published: true,
    };
    const form = useForm<ProjectForm>(empty);
    const photoForm = useForm<{ image: File | null; progress: number; caption: string; taken_at: string }>({ image: null, progress: 0, caption: '', taken_at: '' });

    // Sinkronkan data dialog foto setelah reload agar foto baru langsung tampil
    const currentPhotoProject = photoProject ? projects.data.find((p) => p.id === photoProject.id) ?? photoProject : null;

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData(empty);
        setOpen(true);
    };

    const openEdit = (p: DevelopmentProjectItem) => {
        setEditing(p);
        form.clearErrors();
        form.setData({
            name: p.name, description: p.description ?? '', dusun_id: p.dusun_id ? String(p.dusun_id) : '', location: p.location ?? '', year: p.year,
            budget_source: p.budget_source, budget: String(p.budget), volume: p.volume ?? '', implementer: p.implementer ?? '',
            start_date: p.start_date ?? '', end_date: p.end_date ?? '', progress: p.progress,
            latitude: p.latitude !== null ? String(p.latitude) : '', longitude: p.longitude !== null ? String(p.longitude) : '', is_published: p.is_published,
        });
        setOpen(true);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((d) => ({ ...d, dusun_id: d.dusun_id || null, latitude: d.latitude || null, longitude: d.longitude || null }));
        const options = { onSuccess: () => setOpen(false), preserveScroll: true };
        if (editing) form.put(`/admin/pembangunan/${editing.id}`, options);
        else form.post('/admin/pembangunan', options);
    };

    const openPhotos = (p: DevelopmentProjectItem) => {
        photoForm.reset();
        photoForm.clearErrors();
        photoForm.setData('progress', p.progress);
        setPhotoProject(p);
    };

    const submitPhoto = (e: FormEvent) => {
        e.preventDefault();
        if (!currentPhotoProject) return;
        photoForm.post(`/admin/pembangunan/${currentPhotoProject.id}/foto`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => photoForm.reset('image', 'caption', 'taken_at'),
        });
    };

    const pickedMarker = form.data.latitude && form.data.longitude
        ? [{ id: 0, lat: Number(form.data.latitude), lng: Number(form.data.longitude), title: form.data.name || 'Lokasi kegiatan' }]
        : [];

    return (
        <DashboardLayout title="Pembangunan Desa">
            <Head title="Kelola Pembangunan" />
            <div className="flex justify-end">
                <Button type="button" onClick={openCreate}><Plus className="h-4 w-4" aria-hidden="true" />Tambah Kegiatan</Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Kegiatan</TableHead>
                                <TableHead>Tahun / Sumber</TableHead>
                                <TableHead className="text-right">Anggaran</TableHead>
                                <TableHead className="w-40">Progres</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.data.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Belum ada kegiatan pembangunan.</TableCell></TableRow>
                            ) : (
                                projects.data.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <p className="font-medium">{p.name}</p>
                                            <p className="text-xs text-muted-foreground">{p.dusun?.nama ?? p.location ?? '-'} · {p.photos.length} foto</p>
                                        </TableCell>
                                        <TableCell className="text-xs">{p.year}<br /><span className="text-muted-foreground">{p.budget_source}</span></TableCell>
                                        <TableCell className="text-right tabular-nums">{formatRupiah(p.budget)}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <ProgressBar value={p.progress} label={`Progres ${p.name}`} />
                                                <span className="w-10 text-right text-xs tabular-nums">{p.progress}%</span>
                                            </div>
                                        </TableCell>
                                        <TableCell><Badge variant={p.is_published ? 'success' : 'secondary'}>{p.is_published ? 'Publik' : 'Draft'}</Badge></TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Foto progres ${p.name}`} onClick={() => openPhotos(p)}><Camera className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => openEdit(p)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus ${p.name}`} className="text-destructive" onClick={() => window.confirm(`Hapus kegiatan "${p.name}" beserta fotonya?`) && router.delete(`/admin/pembangunan/${p.id}`, { preserveScroll: true })}>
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
                <DialogContent title={editing ? 'Edit Kegiatan Pembangunan' : 'Tambah Kegiatan Pembangunan'} className="max-w-3xl">
                    <form onSubmit={submit} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
                        <Field>
                            <FieldLabel htmlFor="p_name" required>Nama Kegiatan</FieldLabel>
                            <Input id="p_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            <FieldError message={form.errors.name} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="p_desc">Deskripsi</FieldLabel>
                            <Textarea id="p_desc" rows={3} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="p_year" required>Tahun</FieldLabel>
                                <Input id="p_year" type="number" value={form.data.year} onChange={(e) => form.setData('year', Number(e.target.value))} />
                                <FieldError message={form.errors.year} />
                            </Field>
                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="p_source" required>Sumber Anggaran</FieldLabel>
                                <Select id="p_source" value={form.data.budget_source} onChange={(e) => form.setData('budget_source', e.target.value)}>
                                    {budgetSources.map((s) => <option key={s} value={s}>{s}</option>)}
                                </Select>
                                <FieldError message={form.errors.budget_source} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="p_budget" required>Anggaran (Rp)</FieldLabel>
                                <Input id="p_budget" type="number" inputMode="numeric" min={0} value={form.data.budget} onChange={(e) => form.setData('budget', e.target.value)} />
                                <FieldError message={form.errors.budget} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_volume">Volume</FieldLabel>
                                <Input id="p_volume" value={form.data.volume} placeholder="450 m" onChange={(e) => form.setData('volume', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_progress" required>Progres (%)</FieldLabel>
                                <Input id="p_progress" type="number" min={0} max={100} value={form.data.progress} onChange={(e) => form.setData('progress', Number(e.target.value))} />
                                <FieldError message={form.errors.progress} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="p_dusun">Dusun</FieldLabel>
                                <Select id="p_dusun" value={form.data.dusun_id} onChange={(e) => form.setData('dusun_id', e.target.value)}>
                                    <option value="">— Pilih —</option>
                                    {dusuns.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}
                                </Select>
                            </Field>
                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="p_location">Detail Lokasi</FieldLabel>
                                <Input id="p_location" value={form.data.location} onChange={(e) => form.setData('location', e.target.value)} />
                            </Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                                <FieldLabel htmlFor="p_impl">Pelaksana</FieldLabel>
                                <Input id="p_impl" value={form.data.implementer} onChange={(e) => form.setData('implementer', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_start">Mulai</FieldLabel>
                                <Input id="p_start" type="date" value={form.data.start_date} onChange={(e) => form.setData('start_date', e.target.value)} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="p_end">Selesai</FieldLabel>
                                <Input id="p_end" type="date" value={form.data.end_date} onChange={(e) => form.setData('end_date', e.target.value)} />
                                <FieldError message={form.errors.end_date} />
                            </Field>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium">Titik Lokasi di Peta <span className="font-normal text-muted-foreground">(klik peta atau isi manual)</span></p>
                            <LeafletMap
                                markers={pickedMarker}
                                center={center}
                                label="Peta pemilih lokasi kegiatan"
                                className="h-64"
                                onPick={(lat, lng) => form.setData((d) => ({ ...d, latitude: String(lat), longitude: String(lng) }))}
                            />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="p_lat">Latitude</FieldLabel>
                                    <Input id="p_lat" inputMode="decimal" value={form.data.latitude} onChange={(e) => form.setData('latitude', e.target.value)} />
                                    <FieldError message={form.errors.latitude} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="p_lng">Longitude</FieldLabel>
                                    <Input id="p_lng" inputMode="decimal" value={form.data.longitude} onChange={(e) => form.setData('longitude', e.target.value)} />
                                    <FieldError message={form.errors.longitude} />
                                </Field>
                            </div>
                        </div>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Tampilkan ke publik
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={currentPhotoProject !== null} onOpenChange={(o) => !o && setPhotoProject(null)}>
                <DialogContent title={currentPhotoProject ? `Foto Progres: ${currentPhotoProject.name}` : 'Foto Progres'} className="max-w-3xl">
                    <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
                        <form onSubmit={submitPhoto} className="space-y-4 rounded-lg border border-border p-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="ph_image" required>Foto (maks. 5 MB)</FieldLabel>
                                    <Input id="ph_image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => photoForm.setData('image', e.target.files?.[0] ?? null)} />
                                    <FieldError message={photoForm.errors.image} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="ph_progress" required>Progres saat foto (%)</FieldLabel>
                                    <Input id="ph_progress" type="number" min={0} max={100} value={photoForm.data.progress} onChange={(e) => photoForm.setData('progress', Number(e.target.value))} />
                                    <FieldError message={photoForm.errors.progress} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="ph_date">Tanggal Foto</FieldLabel>
                                    <Input id="ph_date" type="date" value={photoForm.data.taken_at} onChange={(e) => photoForm.setData('taken_at', e.target.value)} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="ph_caption">Keterangan</FieldLabel>
                                    <Input id="ph_caption" value={photoForm.data.caption} onChange={(e) => photoForm.setData('caption', e.target.value)} />
                                </Field>
                            </div>
                            <div className="flex justify-end">
                                <Button type="submit" disabled={photoForm.processing}><Camera className="h-4 w-4" aria-hidden="true" />Unggah Foto</Button>
                            </div>
                        </form>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {currentPhotoProject?.photos.length === 0 && <p className="text-sm text-muted-foreground">Belum ada foto progres.</p>}
                            {currentPhotoProject?.photos.map((ph) => (
                                <figure key={ph.id} className="space-y-1.5">
                                    {ph.image_url && <img src={ph.image_url} alt={ph.caption ?? `Progres ${ph.progress}%`} className="aspect-video w-full rounded-lg object-cover" />}
                                    <figcaption className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                        <span><span className="font-semibold text-foreground">{ph.progress}%</span>{ph.taken_at ? ` · ${formatDateId(ph.taken_at)}` : ''}{ph.caption ? ` · ${ph.caption}` : ''}</span>
                                        <Button type="button" size="sm" variant="ghost" aria-label="Hapus foto" className="text-destructive" onClick={() => window.confirm('Hapus foto ini?') && router.delete(`/admin/pembangunan/foto/${ph.id}`, { preserveScroll: true })}>
                                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
