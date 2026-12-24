import { Head, Link, useForm, usePage} from '@inertiajs/react';
import { ArrowLeft, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input, PasswordInput } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { SharedProps } from '@/types';

export default function RegisterUmkm({
    dusuns,
}: {
    dusuns: Array<{ id: number; nama: string }>;
}) {
    const { village } = usePage<SharedProps>().props;
    const errorSummaryRef = React.useRef<HTMLDivElement>(null);

    const form = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        business_name: '',
        whatsapp_number: '',
        social_media_url: '',
        dusun_id: '',
        address: '',
        description: '',
    });

    const errorEntries = Object.entries(form.errors).filter(([, msg]) => Boolean(msg));

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/pasar-umkm/daftar', {
            onError: () => setTimeout(() => errorSummaryRef.current?.focus(), 20),
        });
    };

    return (
        <PublicLayout>
            <Head title={`Daftar Usaha UMKM — ${village.sebutan_desa} ${village.nama_desa}`} />
            <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
                <Button asChild variant="ghost" size="sm" className="mb-4">
                    <Link href="/pasar-umkm">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke Pasar UMKM
                    </Link>
                </Button>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl">Daftarkan Usaha UMKM Anda</CardTitle>
                        <CardDescription>
                            Setelah mendaftar, Anda dapat langsung mengelola profil usaha dan menambah produk sambil menunggu verifikasi Administrator Desa.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {errorEntries.length > 0 && (
                            <div
                                ref={errorSummaryRef}
                                role="alert"
                                tabIndex={-1}
                                className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                            >
                                <p className="font-semibold">Mohon perbaiki isian berikut:</p>
                                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                                    {errorEntries.map(([field, msg]) => (
                                        <li key={field}>
                                            <a href={`#${field}`} className="underline">{msg}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-4">
                                <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">1. Akun Pemilik</h2>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="name" required>Nama Lengkap Pemilik</FieldLabel>
                                        <Input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                        <FieldError message={form.errors.name} />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="username" required>Username Login</FieldLabel>
                                        <Input id="username" value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} placeholder="contoh: warungsiti" />
                                        <FieldError message={form.errors.username} />
                                    </Field>
                                </div>
                                <Field>
                                    <FieldLabel htmlFor="email" required>Email</FieldLabel>
                                    <Input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                                    <FieldError message={form.errors.email} />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="password" required>Kata Sandi</FieldLabel>
                                        <PasswordInput id="password" autoComplete="new-password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                                        <FieldHint>Minimal 8 karakter.</FieldHint>
                                        <FieldError message={form.errors.password} />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="password_confirmation" required>Ulangi Kata Sandi</FieldLabel>
                                        <PasswordInput id="password_confirmation" autoComplete="new-password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                                    </Field>
                                </div>
                            </div>

                            <div className="space-y-4 border-t border-border pt-5">
                                <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">2. Profil Usaha</h2>
                                <Field>
                                    <FieldLabel htmlFor="business_name" required>Nama Usaha / Toko</FieldLabel>
                                    <Input id="business_name" value={form.data.business_name} onChange={(e) => form.setData('business_name', e.target.value)} placeholder="Contoh: Opak Ketan Ibu Siti" />
                                    <FieldError message={form.errors.business_name} />
                                </Field>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="whatsapp_number" required>No. WhatsApp Pemesanan</FieldLabel>
                                        <Input id="whatsapp_number" value={form.data.whatsapp_number} onChange={(e) => form.setData('whatsapp_number', e.target.value)} placeholder="0812xxxxxxxx" />
                                        <FieldHint>Dipakai untuk tautan Pesan via WhatsApp.</FieldHint>
                                        <FieldError message={form.errors.whatsapp_number} />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="dusun_id">Dusun</FieldLabel>
                                        <Select id="dusun_id" value={form.data.dusun_id} onChange={(e) => form.setData('dusun_id', e.target.value)}>
                                            <option value="">Pilih Dusun</option>
                                            {dusuns.map((d) => <option key={d.id} value={String(d.id)}>{d.nama}</option>)}
                                        </Select>
                                    </Field>
                                </div>
                                <Field>
                                    <FieldLabel htmlFor="social_media_url">Media Sosial Usaha (Opsional)</FieldLabel>
                                    <Input
                                        id="social_media_url"
                                        value={form.data.social_media_url}
                                        onChange={(e) => form.setData('social_media_url', e.target.value)}
                                        placeholder="https://instagram.com/usahakita atau https://tiktok.com/@usahakita"
                                    />
                                    <FieldHint>Cukup 1 tautan akun (Instagram, TikTok, Facebook, dsb.) bila ada.</FieldHint>
                                    <FieldError message={form.errors.social_media_url} />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="address">Alamat Usaha</FieldLabel>
                                    <Input id="address" value={form.data.address} onChange={(e) => form.setData('address', e.target.value)} placeholder="RT / RW / Patokan lokasi" />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="description">Deskripsi Singkat Usaha</FieldLabel>
                                    <Textarea id="description" rows={3} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} placeholder="Ceritakan produk unggulan usaha Anda..." />
                                </Field>
                            </div>

                            <Button type="submit" size="lg" className="w-full" disabled={form.processing}>
                                <UserPlus className="h-4 w-4" aria-hidden="true" />
                                {form.processing ? 'Mendaftarkan...' : 'Daftar & Mulai Kelola UMKM'}
                            </Button>

                            <p className="text-center text-xs text-muted-foreground">
                                Sudah punya akun? <Link href="/login" className="font-medium text-primary hover:underline">Masuk di sini</Link>
                            </p>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </PublicLayout>
    );
}
