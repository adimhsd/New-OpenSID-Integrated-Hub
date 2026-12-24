import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { AidProgramItem, AidRecipientItem, AidTargetType } from '@/types';

const IDENTIFIER_LABEL: Record<AidTargetType, string> = {
    penduduk: 'NIK Penduduk',
    keluarga: 'Nomor KK',
    rtm: 'Nomor RTM',
    kelompok: 'Kode Kelompok',
};

export default function Recipients({ program, recipients }: { program: AidProgramItem; recipients: AidRecipientItem[] }) {
    const form = useForm({ identifier: '', card_number: '', notes: '' });
    const idLabel = IDENTIFIER_LABEL[program.target_type];

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post(`/admin/bantuan/${program.id}/penerima`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <DashboardLayout title={`Penerima: ${program.name}`}>
            <Head title={`Penerima ${program.name}`} />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button asChild variant="outline">
                    <Link href="/admin/bantuan"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Kembali</Link>
                </Button>
                <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Sasaran: {program.target_label}</Badge>
                    <Badge variant="secondary">{program.source}</Badge>
                    <Badge variant="default">{recipients.length} penerima</Badge>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Tambah Penerima</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-4 sm:items-start">
                        <Field>
                            <FieldLabel htmlFor="r_identifier" required>{idLabel}</FieldLabel>
                            <Input id="r_identifier" value={form.data.identifier} onChange={(e) => form.setData('identifier', e.target.value)} />
                            <FieldError message={form.errors.identifier} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="r_card">No. Kartu Peserta</FieldLabel>
                            <Input id="r_card" value={form.data.card_number} onChange={(e) => form.setData('card_number', e.target.value)} />
                            <FieldError message={form.errors.card_number} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="r_notes">Keterangan</FieldLabel>
                            <Input id="r_notes" value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} />
                        </Field>
                        <Button type="submit" disabled={form.processing} className="sm:mt-6"><Plus className="h-4 w-4" aria-hidden="true" />Tambahkan</Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{idLabel}</TableHead>
                                <TableHead>Nama</TableHead>
                                <TableHead>No. Kartu</TableHead>
                                <TableHead>Keterangan</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recipients.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Belum ada penerima.</TableCell></TableRow>
                            ) : (
                                recipients.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-mono text-xs">{r.identifier}</TableCell>
                                        <TableCell className="font-medium">{r.name}</TableCell>
                                        <TableCell className="text-xs">{r.card_number || '-'}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{r.notes || '-'}</TableCell>
                                        <TableCell className="text-right">
                                            <Button type="button" size="sm" variant="ghost" aria-label={`Hapus ${r.name}`} className="text-destructive" onClick={() => window.confirm(`Hapus ${r.name} dari penerima?`) && router.delete(`/admin/bantuan/${program.id}/penerima/${r.id}`, { preserveScroll: true })}>
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </DashboardLayout>
    );
}
