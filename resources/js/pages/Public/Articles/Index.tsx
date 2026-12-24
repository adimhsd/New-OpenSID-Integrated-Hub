import { Head, Link, router, usePage} from '@inertiajs/react';
import { Eye, Newspaper, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatDateId, type ArticleCategoryItem, type ArticleItem, type Paginated, type SharedProps} from '@/types';

export default function ArticlesIndex({
    articles,
    categories,
    filters,
}: {
    articles: Paginated<ArticleItem>;
    categories: ArticleCategoryItem[];
    filters: { q: string; kategori: string };
}) {
    const { village } = usePage<SharedProps>().props;
    const [q, setQ] = React.useState(filters.q);

    const applyFilter = (nextQ: string, nextCat: string) => {
        router.get(
            '/berita',
            { q: nextQ || undefined, kategori: nextCat || undefined },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter(q, filters.kategori);
    };

    return (
        <PublicLayout>
            <Head title={`Berita & Pengumuman — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">Berita &amp; Pengumuman</h1>
                    <p className="mt-2 text-muted-foreground">Kabar kegiatan pemerintahan, pembangunan, dan masyarakat desa.</p>

                    <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant={filters.kategori === '' ? 'default' : 'outline'}
                                onClick={() => applyFilter(q, '')}
                            >
                                Semua
                            </Button>
                            {categories.map((cat) => (
                                <Button
                                    key={cat.id}
                                    type="button"
                                    size="sm"
                                    variant={filters.kategori === cat.slug ? 'default' : 'outline'}
                                    onClick={() => applyFilter(q, cat.slug)}
                                >
                                    {cat.name}
                                    {typeof cat.articles_count === 'number' && (
                                        <span className="opacity-70">({cat.articles_count})</span>
                                    )}
                                </Button>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                                <Input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Cari berita..."
                                    aria-label="Cari berita"
                                    className="w-60 pl-9"
                                />
                            </div>
                            <Button type="submit" variant="outline">Cari</Button>
                        </form>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                {articles.data.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
                        Tidak ada berita yang ditemukan.
                    </div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {articles.data.map((art) => (
                            <Link key={art.id} href={`/berita/${art.slug}`} className="group">
                                <Card className="flex h-full flex-col overflow-hidden transition-colors group-hover:border-primary/40">
                                    {art.cover_url ? (
                                        <img src={art.cover_url} alt={art.title} className="aspect-[16/9] w-full object-cover" />
                                    ) : (
                                        <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted text-muted-foreground">
                                            <Newspaper className="h-10 w-10 opacity-40" aria-hidden="true" />
                                        </div>
                                    )}
                                    <CardHeader className="flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                {art.category && <Badge variant="default">{art.category.name}</Badge>}
                                                {art.is_featured && <Badge variant="warning">Unggulan</Badge>}
                                            </div>
                                            <span className="inline-flex items-center gap-1">
                                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                                {art.views_count}
                                            </span>
                                        </div>
                                        <CardTitle className="mt-2 line-clamp-2 text-lg leading-snug group-hover:text-primary">
                                            {art.title}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">{formatDateId(art.published_at)}</p>
                                        {art.excerpt && (
                                            <CardDescription className="line-clamp-3 leading-relaxed">{art.excerpt}</CardDescription>
                                        )}
                                    </CardHeader>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}

                {articles.last_page > 1 && (
                    <div className="mt-10 flex flex-wrap justify-center gap-1.5">
                        {articles.links.map((link, i) => (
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
            </div>
        </PublicLayout>
    );
}
