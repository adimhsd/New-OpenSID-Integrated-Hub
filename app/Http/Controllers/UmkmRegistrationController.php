<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\BusinessUnit;
use App\Models\Dusun;
use App\Models\User;
use App\Models\VillageProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UmkmRegistrationController extends Controller
{
    public function create(): Response
    {
        $village = VillageProfile::current();

        return Inertia::render('Public/Catalog/RegisterUmkm', [
            'dusuns' => Dusun::query()->orderBy('urut')->orderBy('nama')->get(['id', 'nama']),
        ])->withViewData([
            'seo' => [
                'title' => "Daftar Usaha UMKM — {$village->sebutan_desa} {$village->nama_desa}",
                'description' => 'Daftarkan usaha lokal Anda agar tampil di katalog resmi Pasar UMKM desa.',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'social_media_url' => BusinessUnit::normalizeSocialMediaUrl($request->input('social_media_url')),
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'business_name' => ['required', 'string', 'max:150'],
            'whatsapp_number' => ['required', 'string', 'min:8', 'max:30'],
            'social_media_url' => ['nullable', 'string', 'max:255', 'url:http,https'],
            'dusun_id' => ['nullable', 'exists:dusuns,id'],
            'address' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:1500'],
        ], [
            'name.required' => 'Nama pemilik usaha wajib diisi.',
            'email.unique' => 'Email sudah terdaftar.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak cocok.',
            'business_name.required' => 'Nama usaha / toko wajib diisi.',
            'whatsapp_number.required' => 'Nomor WhatsApp aktif untuk pemesanan wajib diisi.',
            'social_media_url.url' => 'Tautan media sosial harus berupa URL yang valid (contoh: https://instagram.com/namaakun).',
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::query()->create([
                'name' => $validated['name'],
                'username' => $this->uniqueUsernameFromEmail($validated['email']),
                'email' => $validated['email'],
                'phone' => $validated['whatsapp_number'],
                'password' => $validated['password'],
                'is_active' => true,
            ]);
            $user->syncRoles([UserRole::UMKM_OWNER->value]);

            BusinessUnit::query()->create([
                'owner_user_id' => $user->id,
                'dusun_id' => $validated['dusun_id'] ?? null,
                'type' => 'umkm',
                'name' => $validated['business_name'],
                'slug' => BusinessUnit::uniqueSlug($validated['business_name']),
                'owner_display_name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'address' => $validated['address'] ?? null,
                'whatsapp_number' => $validated['whatsapp_number'],
                'social_media_url' => $validated['social_media_url'] ?? null,
                'verification_status' => 'pending',
                'is_active' => true,
            ]);

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/pasar-umkm/kelola')
            ->with('success', 'Pendaftaran usaha berhasil! Anda sudah dapat melengkapi profil dan produk sambil menunggu verifikasi Admin Desa.');
    }

    private function uniqueUsernameFromEmail(string $email): string
    {
        $base = Str::limit(Str::slug(Str::before($email, '@'), '_'), 40, '');
        if ($base === '') {
            $base = 'umkm';
        }

        $candidate = $base;
        $i = 2;
        while (User::query()->where('username', $candidate)->exists()) {
            $candidate = Str::limit($base, 40, '')."_{$i}";
            $i++;
        }

        return $candidate;
    }
}
