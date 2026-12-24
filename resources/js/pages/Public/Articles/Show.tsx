import { Head, Link, usePage} from '@inertiajs/react';
import { ArrowLeft, Calendar, Eye, Share2, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatDateId, type ArticleItem, type SharedProps} from '@/types';

export default function ArticleShow({
    article,
    related,
}: {
    article: ArticleItem;
    related: ArticleItem[];
}) {
    const { village } = usePage<SharedProps>().props;
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${article.title}\n${shareUrl}`)}`;

    return (
        <PublicLayout>
            <Head title={`${article.title} — ${village.sebutan_desa} ${village.nama_desa}`} />

            <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" size="sm" className="mb-6">
                    <Link href="/berita">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke Berita
                    </Link>
                </Button>

                <header className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {article.category && <Badge variant="default">{article.category.name}</Badge>}
                        {article.is_featured && <Badge variant="warning">Unggulan</Badge>}
                    </div>
                    <h1 className="font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                        {article.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4" aria-hidden="true" />
                            {formatDateId(article.published_at)}
                        </span>
                        {article.author && (
                            <span className="inline-flex items-center gap-1.5">
                                <User className="h-4 w-4" aria-hidden="true" />
                                {article.author.name}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            {article.views_count} dibaca
                        </span>
                    </div>
                </header>

                {article.cover_url && (
                    <img
                        src={article.cover_url}
                        alt={article.title}
                        className="mt-8 aspect-[16/9] w-full rounded-xl border border-border object-cover"
                    />
                )}

                <div className="mt-8 max-w-prose space-y-4 whitespace-pre-line text-base leading-relaxed text-foreground sm:text-lg">
                    {article.content}
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                    <p className="text-sm text-muted-foreground">Bagikan informasi ini kepada warga lainnya:</p>
                    <Button asChild variant="success" size="sm">
                        <a href={waShareUrl} target="_blank" rel="noopener noreferrer">
                            <Share2 className="h-4 w-4" aria-hidden="true" />
                            Bagikan ke WhatsApp
                        </a>
                    </Button>
                </div>

                {related.length > 0 && (
                    <section className="mt-14 border-t border-border pt-10">
                        <h2 className="mb-5 font-heading text-xl font-bold text-foreground">Berita Terkait</h2>
                        <div className="grid gap-4 sm:grid-cols-3">
                            {related.map((item) => (
                                <Link key={item.id} href={`/berita/${item.slug}`} className="group">
                                    <Card className="h-full transition-colors group-hover:border-primary/40">
                                        <CardHeader className="p-4">
                                            <p className="text-xs text-muted-foreground">{formatDateId(item.published_at)}</p>
                                            <CardTitle className="line-clamp-2 text-sm leading-snug group-hover:text-primary">
                                                {item.title}
                                            </CardTitle>
                                        </CardHeader>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </article>
        </PublicLayout>
    );
}
