import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field, FieldError, FieldHint, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import type { Paginated, RoleOption, SharedProps } from '@/types';

interface UserRow {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    role: string;
    role_label: string;
    last_login_at: string | null;
    created_at: string | null;
}

export default function Users({
    users,
    roles,
    filters,
}: {
    users: Paginated<UserRow>;
    roles: RoleOption[];
    filters: { search: string; role: string };
}) {
    const { auth } = usePage<SharedProps>().props;
    const [search, setSearch] = React.useState(filters.search);
    const [roleFilter, setRoleFilter] = React.useState(filters.role);
    const [open, setOpen] = React.useState(false);
    const [editing, setEditing] = React.useState<UserRow | null>(null);

    const form = useForm({
        name: '',
        username: '',
        email: '',
        phone: '',
        role: roles[0]?.value ?? 'village_admin',
        is_active: true,
        password: '',
    });

    const applyFilter = (nextSearch: string, nextRole: string) => {
        router.get(
            '/admin/pengguna',
            { search: nextSearch || undefined, role: nextRole || undefined },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault();
        applyFilter(search, roleFilter);
    };

    const openCreate = () => {
        setEditing(null);
        form.clearErrors();
        form.setData({
            name: '',
            username: '',
            email: '',
            phone: '',
            role: 'village_admin',
            is_active: true,
            password: '',
        });
        setOpen(true);
    };

    const openEdit = (user: UserRow) => {
        setEditing(user);
        form.clearErrors();
        form.setData({
            name: user.name,
            username: user.username,
            email: user.email,
            phone: user.phone ?? '',
            role: user.role || 'village_admin',
            is_active: user.is_active,
            password: '',
        });
        setOpen(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const onSuccess = () => setOpen(false);
        if (editing) {
            form.put(`/admin/pengguna/${editing.id}`, { onSuccess });
        } else {
            form.post('/admin/pengguna', { onSuccess });
        }
    };

    const handleDelete = (user: UserRow) => {
        if (window.confirm(`Hapus akun ${user.name}?`)) {
            router.delete(`/admin/pengguna/${user.id}`);
        }
    };

    return (
        <DashboardLayout title="Manajemen Pengguna & Peran">
            <Head title="Manajemen Pengguna" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <form onSubmit={handleSearchSubmit} className="flex flex-1 flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, email, username..."
                            aria-label="Cari pengguna"
                            className="pl-9"
                        />
                    </div>
                    <Select
                        value={roleFilter}
                        aria-label="Filter berdasarkan peran"
                        onChange={(e) => {
                            setRoleFilter(e.target.value);
                            applyFilter(search, e.target.value);
                        }}
                        className="w-auto min-w-[180px]"
                    >
                        <option value="">Semua Peran</option>
                        {roles.map((r) => (
                            <option key={r.value} value={r.value}>
                                {r.label}
                            </option>
                        ))}
                    </Select>
                    <Button type="submit" variant="outline">Cari</Button>
                </form>

                <Button type="button" onClick={openCreate}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah Pengguna
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Pengguna</TableHead>
                                <TableHead>Peran</TableHead>
                                <TableHead>WhatsApp / HP</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Login Terakhir</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.data.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                        Tidak ada pengguna yang sesuai pencarian.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.data.map((u) => {
                                    const isSelf = auth.user?.id === u.id;
                                    return (
                                        <TableRow key={u.id}>
                                            <TableCell>
                                                <div className="font-medium text-foreground">
                                                    {u.name}
                                                    {isSelf && (
                                                        <Badge variant="secondary" className="ml-2">
                                                            Anda
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {u.username} &middot; {u.email}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="default">{u.role_label}</Badge>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">{u.phone || '-'}</TableCell>
                                            <TableCell>
                                                <Badge variant={u.is_active ? 'success' : 'destructive'}>
                                                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {u.last_login_at || 'Belum pernah'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => openEdit(u)}
                                                        aria-label={`Edit ${u.name}`}
                                                    >
                                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        disabled={isSelf}
                                                        className="text-destructive hover:bg-red-50"
                                                        onClick={() => handleDelete(u)}
                                                        aria-label={`Hapus ${u.name}`}
                                                    >
                                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    title={editing ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
                    description="Atur informasi akun dan peran akses pada sistem."
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Field>
                            <FieldLabel htmlFor="u_name" required>Nama Lengkap</FieldLabel>
                            <Input id="u_name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                            <FieldError message={form.errors.name} />
                        </Field>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="u_username" required>Username</FieldLabel>
                                <Input id="u_username" value={form.data.username} onChange={(e) => form.setData('username', e.target.value)} />
                                <FieldError message={form.errors.username} />
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="u_phone">No. WhatsApp / HP</FieldLabel>
                                <Input id="u_phone" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} />
                                <FieldError message={form.errors.phone} />
                            </Field>
                        </div>
                        <Field>
                            <FieldLabel htmlFor="u_email" required>Email</FieldLabel>
                            <Input id="u_email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                            <FieldError message={form.errors.email} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="u_role" required>Peran (Role)</FieldLabel>
                            <Select id="u_role" value={form.data.role} onChange={(e) => form.setData('role', e.target.value)}>
                                {roles.map((r) => (
                                    <option key={r.value} value={r.value}>
                                        {r.label}
                                    </option>
                                ))}
                            </Select>
                            <FieldError message={form.errors.role} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="u_password" required={!editing}>
                                {editing ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
                            </FieldLabel>
                            <Input
                                id="u_password"
                                type="password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                            />
                            <FieldHint>
                                {editing ? 'Biarkan kosong jika tidak ingin mengubah kata sandi.' : 'Minimal 8 karakter.'}
                            </FieldHint>
                            <FieldError message={form.errors.password} />
                        </Field>
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded border-input accent-primary"
                            />
                            Akun Aktif (diizinkan masuk sistem)
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={form.processing}>Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}
