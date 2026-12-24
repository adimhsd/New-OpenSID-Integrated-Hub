<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $roleFilter = trim((string) $request->query('role', ''));

        $users = User::query()
            ->with('roles')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($roleFilter !== '', function ($query) use ($roleFilter) {
                $query->role($roleFilter);
            })
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone,
                'is_active' => $user->is_active,
                'role' => $user->primaryRole()?->value ?? '',
                'role_label' => $user->primaryRole()?->label() ?? 'Tanpa Role',
                'last_login_at' => $user->last_login_at?->format('d M Y H:i'),
                'created_at' => $user->created_at?->format('d M Y'),
            ]);

        return Inertia::render('Admin/Users', [
            'users' => $users,
            'roles' => UserRole::options(),
            'filters' => [
                'search' => $search,
                'role' => $roleFilter,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'max:50', 'alpha_dash', 'unique:users,username'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'is_active' => ['boolean'],
            'password' => ['required', Password::min(8)],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'username.required' => 'Username wajib diisi.',
            'username.unique' => 'Username sudah digunakan.',
            'username.alpha_dash' => 'Username hanya boleh berisi huruf, angka, strip, dan garis bawah.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.required' => 'Kata sandi awal wajib diisi.',
        ]);

        $user = User::query()->create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'password' => $validated['password'],
            'email_verified_at' => now(),
        ]);
        $user->syncRoles([$validated['role']]);

        return back()->with('success', "Akun {$user->name} berhasil ditambahkan.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'max:50', 'alpha_dash', Rule::unique('users', 'username')->ignore($user->id)],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:25'],
            'role' => ['required', Rule::in(array_column(UserRole::cases(), 'value'))],
            'is_active' => ['boolean'],
            'password' => ['nullable', Password::min(8)],
        ]);

        $isSelf = $request->user()->id === $user->id;
        $newActive = (bool) ($validated['is_active'] ?? true);

        if ($isSelf && ! $newActive) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun Anda sendiri.');
        }

        if ($isSelf && $validated['role'] !== UserRole::SUPER_ADMIN->value) {
            return back()->with('error', 'Anda tidak dapat menurunkan peran Super Admin milik Anda sendiri.');
        }

        if (
            $user->hasRole(UserRole::SUPER_ADMIN->value)
            && ($validated['role'] !== UserRole::SUPER_ADMIN->value || ! $newActive)
            && User::role(UserRole::SUPER_ADMIN->value)->where('is_active', true)->count() <= 1
        ) {
            return back()->with('error', 'Minimal harus ada satu akun Super Admin yang aktif.');
        }

        $user->fill([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => $newActive,
        ]);

        if (! empty($validated['password'])) {
            $user->password = $validated['password'];
        }

        $user->save();
        $user->syncRoles([$validated['role']]);

        return back()->with('success', "Data pengguna {$user->name} berhasil diperbarui.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user()->id === $user->id) {
            return back()->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }

        if (
            $user->hasRole(UserRole::SUPER_ADMIN->value)
            && User::role(UserRole::SUPER_ADMIN->value)->where('is_active', true)->count() <= 1
        ) {
            return back()->with('error', 'Tidak dapat menghapus satu-satunya Super Admin aktif.');
        }

        $user->delete();

        return back()->with('success', 'Pengguna berhasil dihapus.');
    }
}
