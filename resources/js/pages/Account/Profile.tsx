import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input, PasswordInput } from '@/components/ui/input';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export default function Profile({
    account,
}: {
    account: {
        name: string;
        username: string;
        email: string;
        phone: string | null;
    };
}) {
    const form = useForm({
        name: account.name,
        phone: account.phone ?? '',
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.put('/akun', {
            onSuccess: () => form.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <DashboardLayout title="Profil Akun">
            <Head title="Profil Akun" />

            <Card className="max-w-2xl">
                <CardHeader>
                    <CardTitle>Pengaturan Akun Saya</CardTitle>
                    <CardDescription>
                        Username: <strong>{account.username}</strong> &middot; Email: <strong>{account.email}</strong>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="name" required>Nama Lengkap</FieldLabel>
                            <Input
                                id="name"
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                            />
                            <FieldError message={form.errors.name} />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="phone">Nomor WhatsApp / Telepon</FieldLabel>
                            <Input
                                id="phone"
                                value={form.data.phone}
                                onChange={(e) => form.setData('phone', e.target.value)}
                                placeholder="0812xxxxxxxx"
                            />
                            <FieldError message={form.errors.phone} />
                        </Field>

                        <div className="border-t border-border pt-4">
                            <p className="mb-3 text-sm font-semibold text-foreground">Ubah Kata Sandi (Opsional)</p>
                            <div className="space-y-4">
                                <Field>
                                    <FieldLabel htmlFor="current_password">Kata Sandi Saat Ini</FieldLabel>
                                    <PasswordInput
                                        id="current_password"
                                        autoComplete="current-password"
                                        value={form.data.current_password}
                                        onChange={(e) => form.setData('current_password', e.target.value)}
                                    />
                                    <FieldError message={form.errors.current_password} />
                                </Field>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="password">Kata Sandi Baru</FieldLabel>
                                        <PasswordInput
                                            id="password"
                                            autoComplete="new-password"
                                            value={form.data.password}
                                            onChange={(e) => form.setData('password', e.target.value)}
                                        />
                                        <FieldHint>Minimal 8 karakter.</FieldHint>
                                        <FieldError message={form.errors.password} />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="password_confirmation">Konfirmasi Kata Sandi Baru</FieldLabel>
                                        <PasswordInput
                                            id="password_confirmation"
                                            autoComplete="new-password"
                                            value={form.data.password_confirmation}
                                            onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                        />
                                    </Field>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2">
                            <Button type="submit" disabled={form.processing}>
                                <Save className="h-4 w-4" aria-hidden="true" />
                                {form.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </DashboardLayout>
    );
}
