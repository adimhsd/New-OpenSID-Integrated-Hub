import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { GalleryItemType, Paginated } from '@/types';

export default function Gallery({
    items,
    albums,
}: {
    items: Paginated<GalleryItemType>;
    albums: string[];
}) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<GalleryItemType | null>(null);

    const form = useForm({
        title: '',
        album: 'Kegiatan Desa',
        caption: '',
        event_date: '',
        is_published: true,
        image: null as File | null,
    });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ title: '', album: albums[0] || 'Kegiatan Desa', caption: '', event_date: '', is_published: true, image: null });
        setOpen(true);
    };

    const openEdit = (item: GalleryItemType) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            title: item.title,
            album: item.album,
            caption: item.caption ?? '',
            event_date: item.event_date ? item.event_date.slice(0, 10) : '',
            is_published: item.is_published,
            image: null,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/galeri/${editing.id}` : '/admin/galeri';
        form.post(url, { forceFormData: true, onSuccess: () => setOpen(false) });
    };

    return (
        <DashboardLayout title="Galeri Dokumentasi">
            <Head title="Kelola Galeri" />
            <div className="flex justify-end">
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Unggah Foto
                </Button>
            </div>

            {items.data.length === 0 ? (
                <Card>
                    <CardContent className="py-12 text-center text-sm text-muted-foreground">
                        Belum ada foto di galeri. Klik &ldquo;Unggah Foto&rdquo; untuk menambahkan dokumentasi.
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {items.data.map((item) => (
                        <Card key={item.id} className="overflow-hidden">
                            <img src={item.image_url ?? ''} alt={item.title} className="aspect-[4/3] w-full object-cover" />
                            <CardContent className="space-y-2 p-3.5">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                                        <p className="truncate text-xs text-muted-foreground">{item.album}</p>
                                    </div>
                                    <Badge variant={item.is_published ? 'success' : 'secondary'}>
                                        {item.is_published ? 'Publik' : 'Draft'}
                                    </Badge>
                                </div>
                                <div className="flex justify-end gap-1">
                                    <Button type="button" size="sm" variant="ghost" aria-label={`Edit foto ${item.title}`} onClick={() => openEdit(item)}><Pencil className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                                    <Button type="button" size="sm" variant="ghost" aria-label={`Hapus foto ${item.title}`} className="text-destructive" onClick={() => window.confirm(`Hapus foto "${item.title}"?`) && router.delete(`/admin/galeri/${item.id}`)}>
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent title={editing ? 'Edit Foto Galeri' : 'Unggah Foto Baru'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="g_title" required>Judul Foto</FieldLabel>
                            <Input id="g_title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                            <FieldError message={form.errors.title} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="g_album" required>Nama Album</FieldLabel>
                                <Input id="g_album" value={form.data.album} onChange={(e) => form.setData('album', e.target.value)} />
                                <FieldError message={form.errors.album} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="g_date">Tanggal Kegiatan</FieldLabel>
                                <Input id="g_date" type="date" value={form.data.event_date} onChange={(e) => form.setData('event_date', e.target.value)} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="g_caption">Keterangan</FieldLabel>
                            <Textarea id="g_caption" rows={2} value={form.data.caption} onChange={(e) => form.setData('caption', e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="g_img" required={!editing}>Berkas Foto</FieldLabel>
                            <input
                                id="g_img"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('image', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldError message={form.errors.image} />
                        </Field>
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
        </DashboardLayout>
    );
}
