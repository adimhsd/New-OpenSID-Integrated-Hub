import { Head, Link, router, useForm } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Tag, Trash2 } from 'lucide-react';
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
import { formatDateId, type ArticleCategoryItem, type ArticleItem, type Paginated } from '@/types';

export default function Articles({
    articles,
    categories,
    filters,
}: {
    articles: Paginated<ArticleItem>;
    categories: ArticleCategoryItem[];
    filters: { search: string; category_id: string };
}) {
    const [search, setSearch] = React.useState(filters.search);
    const [open, setOpen] = React.useState(false);
    const [catOpen, setCatOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<ArticleItem | null>(null);

    const form = useForm({
        category_id: '',
        title: '',
        excerpt: '',
        content: '',
        is_featured: false,
        is_published: true,
        cover: null as File | null,
        remove_cover: false,
    });

    const catForm = useForm({ name: '' });

    const applyFilter = (nextSearch: string, nextCat: string) => {
        router.get(
            '/admin/berita',
            { search: nextSearch || undefined, category_id: nextCat || undefined },
            { preserveState: true, replace: true },
        );
    };

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            category_id: categories[0] ? String(categories[0].id) : '',
            title: '',
            excerpt: '',
            content: '',
            is_featured: false,
            is_published: true,
            cover: null,
            remove_cover: false,
        });
        setOpen(true);
    };

    const openEdit = (item: ArticleItem) => {
        setEditing(item);
        form.clearErrors();
        form.setData({
            category_id: item.category_id ? String(item.category_id) : '',
            title: item.title,
            excerpt: item.excerpt ?? '',
            content: item.content,
            is_featured: item.is_featured,
            is_published: item.is_published,
            cover: null,
            remove_cover: false,
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const url = editing ? `/admin/berita/${editing.id}` : '/admin/berita';
        form.post(url, { forceFormData: true, onSuccess: () => setOpen(false) });
    };

    const handleAddCategory = (e: FormEvent) => {
        e.preventDefault();
        catForm.post('/admin/berita/kategori', { onSuccess: () => catForm.reset() });
    };

    return (
        <DashboardLayout title="Berita & Artikel Desa">
            <Head title="Kelola Berita" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter(search, filters.category_id);
                    }}
                    className="flex flex-1 flex-wrap items-center gap-2"
                >
                    <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            aria-label="Cari judul berita"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul berita..."
                            className="pl-9"
                        />
                    </div>
                    <Select
                        aria-label="Filter kategori berita"
                        value={filters.category_id}
                        onChange={(e) => applyFilter(search, e.target.value)}
                        className="w-auto min-w-[160px]"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((c) => (
                            <option key={c.id} value={String(c.id)}>{c.name}</option>
                        ))}
                    </Select>
                    <Button type="submit" variant="outline">Cari</Button>
                </form>

                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={() => setCatOpen(true)}>
                        <Tag className="h-4 w-4" aria-hidden="true" />
                        Kategori
                    </Button>
                    <Button type="button" onClick={openCreate}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tulis Berita
                    </Button>
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Dibaca</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {articles.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                        Belum ada berita.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                articles.data.map((a) => (
                                    <TableRow key={a.id}>
                                        <TableCell>
                                            <p className="font-medium text-foreground">{a.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatDateId(a.published_at || a.created_at)}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{a.category?.name || 'Umum'}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                <Badge variant={a.is_published ? 'success' : 'secondary'}>
                                                    {a.is_published ? 'Terbit' : 'Draft'}
                                                </Badge>
                                                {a.is_featured && <Badge variant="warning">Unggulan</Badge>}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{a.views_count}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex gap-1">
                                                {a.is_published && (
                                                    <Button asChild size="sm" variant="ghost">
                                                        <Link href={`/berita/${a.slug}`} aria-label={`Lihat ${a.title}`}>
                                                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button type="button" size="sm" variant="ghost" onClick={() => openEdit(a)} aria-label={`Edit ${a.title}`}>
                                                    <Pencil className="h-4 w-4" aria-hidden="true" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:bg-red-50"
                                                    onClick={() => window.confirm(`Hapus berita "${a.title}"?`) && router.delete(`/admin/berita/${a.id}`)}
                                                    aria-label={`Hapus ${a.title}`}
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
                <DialogContent title={editing ? 'Edit Berita' : 'Tulis Berita Baru'} className="max-w-2xl">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="a_title" required>Judul Berita</FieldLabel>
                            <Input id="a_title" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} />
                            <FieldError message={form.errors.title} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="a_cat">Kategori</FieldLabel>
                            <Select id="a_cat" value={form.data.category_id} onChange={(e) => form.setData('category_id', e.target.value)}>
                                <option value="">Tanpa Kategori</option>
                                {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
                            </Select>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="a_excerpt">Ringkasan (Opsional)</FieldLabel>
                            <Textarea id="a_excerpt" rows={2} value={form.data.excerpt} onChange={(e) => form.setData('excerpt', e.target.value)} />
                            <FieldHint>Jika kosong, diambil otomatis dari awal isi berita.</FieldHint>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="a_content" required>Isi Berita</FieldLabel>
                            <Textarea id="a_content" rows={8} value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} />
                            <FieldError message={form.errors.content} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="a_cover">Gambar Sampul (Opsional)</FieldLabel>
                            <input
                                id="a_cover"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e: ChangeEvent<HTMLInputElement>) => form.setData('cover', e.target.files?.[0] ?? null)}
                                className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium"
                            />
                            <FieldError message={form.errors.cover} />
                        </Field>
                        <div className="flex flex-wrap gap-5">
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                                <input type="checkbox" checked={form.data.is_published} onChange={(e) => form.setData('is_published', e.target.checked)} className="h-4 w-4 accent-primary" />
                                Terbitkan ke publik
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm">
                                <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} className="h-4 w-4 accent-primary" />
                                Tandai sebagai unggulan
                            </label>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={catOpen} onOpenChange={setCatOpen}>
                <DialogContent title="Kelola Kategori Berita">
                    <form onSubmit={handleAddCategory} className="mb-4 flex gap-2">
                        <Input
                            aria-label="Nama kategori baru"
                            value={catForm.data.name}
                            onChange={(e) => catForm.setData('name', e.target.value)}
                            placeholder="Nama kategori baru"
                        />
                        <Button type="submit" disabled={catForm.processing}>Tambah</Button>
                    </form>
                    <FieldError message={catForm.errors.name} />
                    <div className="mt-3 space-y-2">
                        {categories.map((c) => (
                            <div key={c.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                                <span>{c.name} <span className="text-xs text-muted-foreground">({c.articles_count ?? 0})</span></span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    aria-label={`Hapus kategori ${c.name}`}
                                    className="text-destructive"
                                    onClick={() => window.confirm(`Hapus kategori "${c.name}"?`) && router.delete(`/admin/berita/kategori/${c.id}`)}
                                >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
