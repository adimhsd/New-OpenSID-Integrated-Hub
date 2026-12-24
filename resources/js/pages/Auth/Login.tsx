import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Building2, LogIn } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { SharedProps } from '@/types';

export default function Login() {
    const { village } = usePage<SharedProps>().props;
    const form = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
            <Head title={`Masuk Sistem — ${village.sebutan_desa} ${village.nama_desa}`} />

            <div className="w-full max-w-md space-y-6">
                <div className="flex flex-col items-center text-center">
                    {village.logo_url ? (
                        <img
                            src={village.logo_url}
                            alt={`Logo ${village.sebutan_desa} ${village.nama_desa}`}
                            className="mb-3 h-14 w-14 rounded-xl border border-border bg-white object-contain p-1"
                        />
                    ) : (
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <Building2 className="h-7 w-7" aria-hidden="true" />
                        </div>
                    )}
                    <h1 className="font-heading text-2xl font-bold text-foreground">
                        {village.sebutan_desa} {village.nama_desa}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Masuk untuk pengelola desa, UMKM, BUMDes, atau KDMP
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Masuk ke Dashboard</CardTitle>
                        <CardDescription>
                            Gunakan email atau username yang terdaftar.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Field>
                                <FieldLabel htmlFor="login" required>
                                    Email atau Username
                                </FieldLabel>
                                <Input
                                    id="login"
                                    name="login"
                                    autoComplete="username"
                                    value={form.data.login}
                                    onChange={(e) => form.setData('login', e.target.value)}
                                    placeholder="contoh: admindesa"
                                    aria-invalid={Boolean(form.errors.login)}
                                />
                                <FieldError message={form.errors.login} />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="password" required>
                                    Kata Sandi
                                </FieldLabel>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    aria-invalid={Boolean(form.errors.password)}
                                />
                                <FieldError message={form.errors.password} />
                            </Field>

                            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(e) => form.setData('remember', e.target.checked)}
                                    className="h-4 w-4 rounded border-input accent-primary"
                                />
                                Ingat saya di perangkat ini
                            </label>

                            <Button type="submit" className="w-full" disabled={form.processing}>
                                <LogIn className="h-4 w-4" aria-hidden="true" />
                                {form.processing ? 'Memproses...' : 'Masuk'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="text-center">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Kembali ke Website Desa
                    </Link>
                </div>
            </div>
        </div>
    );
}
