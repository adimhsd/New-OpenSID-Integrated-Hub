import { Head, useForm, usePage } from '@inertiajs/react';
import { IdCard, LogIn } from 'lucide-react';
import type { FormEvent } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PublicLayout } from '@/layouts/PublicLayout';
import type { SharedProps } from '@/types';

export default function MandiriLogin() {
    const { village, flash } = usePage<SharedProps>().props;
    const form = useForm({
        nik: '',
        pin: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/layanan-mandiri/masuk', {
            onFinish: () => form.reset('pin'),
        });
    };

    return (
        <PublicLayout>
            <Head title={`Layanan Mandiri Warga — ${village.sebutan_desa} ${village.nama_desa}`} />

            <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-14 sm:px-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <IdCard className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h1 className="font-heading text-2xl font-bold text-foreground">Layanan Mandiri Warga</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Ajukan surat keterangan dan pantau status permohonan {village.sebutan_desa} {village.nama_desa}.
                    </p>
                </div>

                {flash.success && <Alert variant="success" message={flash.success} />}
                {flash.error && <Alert variant="error" message={flash.error} />}

                <Card>
                    <CardHeader>
                        <CardTitle>Masuk dengan NIK &amp; PIN</CardTitle>
                        <CardDescription>
                            Masukkan 16 digit NIK dan 6 digit PIN Layanan Mandiri Anda.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Field>
                                <FieldLabel htmlFor="m_nik" required>NIK (16 digit)</FieldLabel>
                                <Input
                                    id="m_nik"
                                    inputMode="numeric"
                                    maxLength={16}
                                    autoComplete="username"
                                    value={form.data.nik}
                                    onChange={(e) => form.setData('nik', e.target.value.replace(/\D/g, ''))}
                                />
                                <FieldError message={form.errors.nik} />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="m_pin" required>PIN (6 digit)</FieldLabel>
                                <Input
                                    id="m_pin"
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={6}
                                    autoComplete="current-password"
                                    value={form.data.pin}
                                    onChange={(e) => form.setData('pin', e.target.value.replace(/\D/g, ''))}
                                />
                                <FieldError message={form.errors.pin} />
                            </Field>

                            <Button type="submit" className="w-full" disabled={form.processing}>
                                <LogIn className="h-4 w-4" aria-hidden="true" />
                                Masuk Layanan Mandiri
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <p className="rounded-lg border border-border bg-card p-4 text-center text-xs leading-relaxed text-muted-foreground">
                    Belum memiliki PIN atau lupa PIN? Silakan datang ke kantor {village.sebutan_desa} {village.nama_desa} membawa KTP/KK agar operator dapat mengaktifkan atau mereset PIN Anda.
                </p>
            </div>
        </PublicLayout>
    );
}
