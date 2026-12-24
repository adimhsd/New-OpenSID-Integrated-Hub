import { Head, router, useForm, usePage } from '@inertiajs/react';
import { MessageSquareWarning, Search, Send } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import * as React from 'react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { Paginated, PublicComplaintItem, SharedProps } from '@/types';

const statusBadgeVariant = (status: PublicComplaintItem['status']) => {
    switch (status) {
        case 'resolved':
            return 'success' as const;
        case 'processing':
            return 'default' as const;
        case 'rejected':
            return 'destructive' as const;
        default:
            return 'warning' as const;
    }
};

export default function Complaints({
    categories,
    ticketQuery,
    trackedComplaint,
    publicComplaints,
}: {
    categories: string[];
    ticketQuery: string;
    trackedComplaint: PublicComplaintItem | null;
    publicComplaints: Paginated<PublicComplaintItem>;
}) {
    const { flash, village } = usePage<SharedProps>().props;
    const [ticketInput, setTicketInput] = React.useState(ticketQuery);
    const errorSummaryRef = React.useRef<HTMLDivElement>(null);

    const form = useForm({
        reporter_name: '',
        reporter_nik: '',
        reporter_phone: '',
        is_anonymous: false,
        category: categories[0] ?? 'Pelayanan Umum',
        subject: '',
        message: '',
        location: '',
        photo: null as File | null,
    });

    const errorEntries = Object.entries(form.errors).filter(([, msg]) => Boolean(msg));

    const handleTrack = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/pengaduan',
            { tiket: ticketInput.trim() || undefined },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/pengaduan', {
            forceFormData: true,
            onError: () => {
                setTimeout(() => errorSummaryRef.current?.focus(), 20);
            },
            onSuccess: () => {
                form.reset();
            },
        });
    };

    return (
        <PublicLayout>
            <Head title={`Pengaduan & Aspirasi Warga — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="border-b border-border bg-card">
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                    <Badge variant="default" className="mb-3">Layanan Aspirasi</Badge>
                    <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
                        Pengaduan &amp; Aspirasi Warga
                    </h1>
                    <p className="mt-2 max-w-prose text-muted-foreground">
                        Sampaikan laporan, keluhan layanan, atau saran pembangunan. NIK dan nomor telepon Anda dijaga kerahasiaannya dan tidak ditampilkan ke publik.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
                <Alert variant="success" message={flash.success} />
                <Alert variant="error" message={flash.error} />

                <div className="grid gap-8 lg:grid-cols-3">
                    {/* Form Pengaduan */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Kirim Pengaduan Baru</CardTitle>
                                <CardDescription>
                                    Setelah dikirim, Anda akan mendapatkan kode tiket untuk memantau status tindak lanjut.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {errorEntries.length > 0 && (
                                    <div
                                        ref={errorSummaryRef}
                                        role="alert"
                                        tabIndex={-1}
                                        aria-labelledby="complaint-error-title"
                                        className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                                    >
                                        <p id="complaint-error-title" className="font-semibold">
                                            Mohon perbaiki isian berikut:
                                        </p>
                                        <ul className="mt-1.5 list-disc space-y-1 pl-5">
                                            {errorEntries.map(([field, msg]) => (
                                                <li key={field}>
                                                    <a href={`#${field}`} className="underline">
                                                        {msg}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="reporter_name" required>Nama Lengkap Pelapor</FieldLabel>
                                            <Input
                                                id="reporter_name"
                                                value={form.data.reporter_name}
                                                onChange={(e) => form.setData('reporter_name', e.target.value)}
                                            />
                                            <FieldError message={form.errors.reporter_name} />
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="reporter_phone" required>No. WhatsApp / Telepon</FieldLabel>
                                            <Input
                                                id="reporter_phone"
                                                placeholder="0812xxxxxxxx"
                                                value={form.data.reporter_phone}
                                                onChange={(e) => form.setData('reporter_phone', e.target.value)}
                                            />
                                            <FieldHint>Hanya terlihat oleh petugas desa.</FieldHint>
                                            <FieldError message={form.errors.reporter_phone} />
                                        </Field>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="reporter_nik">NIK (Opsional)</FieldLabel>
                                            <Input
                                                id="reporter_nik"
                                                inputMode="numeric"
                                                maxLength={16}
                                                value={form.data.reporter_nik}
                                                onChange={(e) => form.setData('reporter_nik', e.target.value)}
                                            />
                                            <FieldHint>16 digit angka; dirahasiakan.</FieldHint>
                                            <FieldError message={form.errors.reporter_nik} />
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="category" required>Kategori Pengaduan</FieldLabel>
                                            <Select
                                                id="category"
                                                value={form.data.category}
                                                onChange={(e) => form.setData('category', e.target.value)}
                                            >
                                                {categories.map((cat) => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </Select>
                                            <FieldError message={form.errors.category} />
                                        </Field>
                                    </div>

                                    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                                        <input
                                            type="checkbox"
                                            checked={form.data.is_anonymous}
                                            onChange={(e) => form.setData('is_anonymous', e.target.checked)}
                                            className="h-4 w-4 rounded border-input accent-primary"
                                        />
                                        Sembunyikan nama saya jika pengaduan ini dipublikasikan
                                    </label>

                                    <Field>
                                        <FieldLabel htmlFor="subject" required>Judul Laporan</FieldLabel>
                                        <Input
                                            id="subject"
                                            value={form.data.subject}
                                            onChange={(e) => form.setData('subject', e.target.value)}
                                            placeholder="Contoh: Lampu jalan RW 001 padam"
                                        />
                                        <FieldError message={form.errors.subject} />
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="location">Lokasi Kejadian (Opsional)</FieldLabel>
                                        <Input
                                            id="location"
                                            value={form.data.location}
                                            onChange={(e) => form.setData('location', e.target.value)}
                                            placeholder="Dusun / RW / RT atau patokan lokasi"
                                        />
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="message" required>Uraian Pengaduan</FieldLabel>
                                        <Textarea
                                            id="message"
                                            rows={4}
                                            value={form.data.message}
                                            onChange={(e) => form.setData('message', e.target.value)}
                                            placeholder="Jelaskan permasalahan atau saran secara jelas..."
                                        />
                                        <FieldError message={form.errors.message} />
                                    </Field>

                                    <Field>
                                        <FieldLabel htmlFor="photo">Lampiran Foto (Opsional)</FieldLabel>
                                        <input
                                            id="photo"
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                                form.setData('photo', e.target.files?.[0] ?? null)
                                            }
                                            className="block text-sm text-muted-foreground file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-input file:bg-card file:px-3 file:py-2 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted"
                                        />
                                        <FieldHint>Format JPG/PNG/WebP maksimal 2 MB.</FieldHint>
                                        <FieldError message={form.errors.photo} />
                                    </Field>

                                    <Button type="submit" size="lg" disabled={form.processing}>
                                        <Send className="h-4 w-4" aria-hidden="true" />
                                        {form.processing ? 'Mengirim...' : 'Kirim Pengaduan'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Lacak Tiket */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Lacak Status Tiket</CardTitle>
                                <CardDescription>Masukkan kode tiket (mis. ADU-DEMO-0001).</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <form onSubmit={handleTrack} className="flex gap-2">
                                    <Input
                                        value={ticketInput}
                                        onChange={(e) => setTicketInput(e.target.value)}
                                        placeholder="ADU-XXXX-XXXX"
                                        aria-label="Kode tiket pengaduan"
                                    />
                                    <Button type="submit" variant="outline" aria-label="Cari tiket">
                                        <Search className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                </form>

                                {ticketQuery && !trackedComplaint && (
                                    <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                                        Kode tiket <strong>{ticketQuery}</strong> tidak ditemukan.
                                    </p>
                                )}

                                {trackedComplaint && (
                                    <div className="space-y-2.5 rounded-lg border border-border bg-muted/40 p-4 text-sm">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="font-mono text-xs font-semibold text-foreground">
                                                {trackedComplaint.ticket_code}
                                            </span>
                                            <Badge variant={statusBadgeVariant(trackedComplaint.status)}>
                                                {trackedComplaint.status_label}
                                            </Badge>
                                        </div>
                                        <p className="font-semibold text-foreground">{trackedComplaint.subject}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Pelapor: {trackedComplaint.reporter_name} &middot; {trackedComplaint.category}
                                        </p>
                                        {trackedComplaint.admin_response && (
                                            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                                                <p className="font-semibold">Tanggapan Pemerintah Desa:</p>
                                                <p className="mt-1 leading-relaxed">{trackedComplaint.admin_response}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Pengaduan Publik */}
                <section className="space-y-4">
                    <h2 className="font-heading text-2xl font-bold text-foreground">Daftar Pengaduan yang Dipublikasikan</h2>
                    {publicComplaints.data.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                            Belum ada pengaduan yang dipublikasikan.
                        </p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {publicComplaints.data.map((c) => (
                                <Card key={c.ticket_code}>
                                    <CardContent className="space-y-2.5 p-5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <MessageSquareWarning className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                                {c.category}
                                            </span>
                                            <Badge variant={statusBadgeVariant(c.status)}>{c.status_label}</Badge>
                                        </div>
                                        <h3 className="font-heading text-base font-bold text-foreground">{c.subject}</h3>
                                        <p className="text-sm leading-relaxed text-muted-foreground">{c.message}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Oleh: {c.reporter_name} &middot; {c.created_at}
                                        </p>
                                        {c.admin_response && (
                                            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                                                <p className="font-semibold">Tanggapan Desa:</p>
                                                <p className="mt-1 leading-relaxed">{c.admin_response}</p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </PublicLayout>
    );
}
