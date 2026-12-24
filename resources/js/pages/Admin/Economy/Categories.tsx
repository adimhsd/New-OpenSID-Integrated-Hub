import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { ProductCategoryItem } from '@/types';

export default function Categories({ categories }: { categories: ProductCategoryItem[] }) {
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<ProductCategoryItem | null>(null);

    const form = useForm({ name: '', urut: '1', is_active: true });

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({ name: '', urut: String(categories.length + 1), is_active: true });
        setOpen(true);
    };

    const openEdit = (cat: ProductCategoryItem) => {
        setEditing(cat);
        form.clearErrors();
        form.setData({ name: cat.name, urut: String(cat.urut ?? 1), is_active: cat.is_active ?? true });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setOpen(false);
        if (editing) {
            form.put(`/admin/ekonomi/kategori/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/ekonomi/kategori', { onSuccess });
        }
    };

    return (
        <DashboardLayout title="Kategori Produk">
            <Head title="Kategori Produk" />
            <div className="flex justify-end">
                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Kategori
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Slug</TableHead>
                                <TableHead>Jumlah Produk</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categories.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada kategori.</TableCell>
                                </TableRow>
                            ) : (
                                categories.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                                        <TableCell className="font-mono text-xs text-muted-foreground">{c.slug}</TableCell>
                                        <TableCell>{c.products_count ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={c.is_active ? 'success' : 'secondary'}>
                                                {c.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Edit kategori ${c.name}`} onClick={() => openEdit(c)}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                                                <Button type="button" size="sm" variant="ghost" aria-label={`Hapus kategori ${c.name}`} className="text-destructive" onClick={() => window.confirm(`Hapus kategori "${c.name}"?`) && router.delete(`/admin/ekonomi/kategori/${c.id}`)}>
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
                <DialogContent title={editing ? 'Edit Kategori' : 'Tambah Kategori'}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="c_name" required>Nama Kategori</FieldLabel>
                            <Input id="c_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            <FieldError message={form.errors.name} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="c_urut">Urutan Tampil</FieldLabel>
                            <Input id="c_urut" type="number" min={1} value={form.data.urut} onChange={(e) => form.setData('urut', e.target.value)} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} className="h-4 w-4 accent-primary" />
                            Aktif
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
