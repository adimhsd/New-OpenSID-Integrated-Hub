import { Head, router, usePage} from '@inertiajs/react';
import { Download, FileText, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PublicLayout } from '@/layouts/PublicLayout';
import { formatBytes, type Paginated, type PublicDocumentItem, type RoleOption, type SharedProps} from '@/types';

export default function Documents({
    documents,
    categories,
    types,
    years,
    filters,
}: {
    documents: Paginated<PublicDocumentItem>;
    categories: RoleOption[];
    types: RoleOption[];
    years: number[];
    filters: { q: string; kategori: string; jenis: string; tahun: string };
}) {
    const { village } = usePage<SharedProps>().props;
    const [q, setQ] = React.useState(filters.q);

    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, q, ...next };
        router.get(
            '/informasi-publik',
            {
                q: merged.q || undefined,
                kategori: merged.kategori || undefined,
                jenis: merged.jenis || undefined,
                tahun: merged.tahun || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter({ q });
    };

    return (
        <PublicLayout>
            <Head title={`Informasi Publik & PPID — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">PPID Desa</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
                        Keterbukaan Informasi Publik
                    </h1>
                    <p className="mt-2 max-w-prose text-muted-foreground">
                        Akses dokumen Peraturan Desa, laporan berkala, serta informasi publik resmi {village.sebutan_desa} {village.nama_desa}.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant={filters.kategori === '' ? 'default' : 'outline'}
                            onClick={() => applyFilter({ kategori: '' })}
                        >
                            Semua Kategori
                        </Button>
                        {categories.map((cat) => (
                            <Button
                                key={cat.value}
                                type="button"
                                size="sm"
                                variant={filters.kategori === cat.value ? 'default' : 'outline'}
                                onClick={() => applyFilter({ kategori: cat.value })}
                            >
                                {cat.label}
                            </Button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-center gap-2">
                        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Cari judul atau nomor dokumen..."
                                aria-label="Cari dokumen"
                                className="pl-9"
                            />
                        </div>
                        <Select
                            value={filters.jenis}
                            aria-label="Filter jenis dokumen"
                            onChange={(e) => applyFilter({ jenis: e.target.value })}
                            className="w-auto min-w-[180px]"
                        >
                            <option value="">Semua Jenis</option>
                            {types.map((t) => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </Select>
                        <Select
                            value={filters.tahun}
                            aria-label="Filter tahun"
                            onChange={(e) => applyFilter({ tahun: e.target.value })}
                            className="w-auto min-w-[120px]"
                        >
                            <option value="">Semua Tahun</option>
                            {years.map((y) => (
                                <option key={y} value={String(y)}>{y}</option>
                            ))}
                        </Select>
                        <Button type="submit" variant="outline">Terapkan</Button>
                    </form>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Judul Dokumen</TableHead>
                                    <TableHead>Kategori PPID</TableHead>
                                    <TableHead>Tahun</TableHead>
                                    <TableHead>Berkas</TableHead>
                                    <TableHead className="text-right">Unduh</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {documents.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                                            Tidak ada dokumen publik yang sesuai filter.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    documents.data.map((doc) => (
                                        <TableRow key={doc.id}>
                                            <TableCell>
                                                <div className="flex items-start gap-2.5">
                                                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                                                    <div>
                                                        <p className="font-medium text-foreground">{doc.title}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            {doc.type_label}
                                                            {doc.nomor_dokumen ? ` · No. ${doc.nomor_dokumen}` : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="default">{doc.ppid_label}</Badge>
                                            </TableCell>
                                            <TableCell>{doc.year}</TableCell>
                                            <TableCell className="text-xs uppercase text-muted-foreground">
                                                {doc.file_ext || 'PDF'} &middot; {formatBytes(doc.file_size)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button asChild size="sm" variant="outline">
                                                    <a href={`/informasi-publik/${doc.id}/unduh`}>
                                                        <Download className="h-4 w-4" aria-hidden="true" />
                                                        Unduh
                                                    </a>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {documents.last_page > 1 && (
                    <div className="mt-8 flex flex-wrap justify-center gap-1.5">
                        {documents.links.map((link, i) => (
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
