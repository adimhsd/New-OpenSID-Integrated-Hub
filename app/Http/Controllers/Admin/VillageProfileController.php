<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VillageProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VillageProfileController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('Admin/VillageProfile', [
            'profile' => VillageProfile::current(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $profile = VillageProfile::current();

        $validated = $request->validate([
            'nama_desa' => ['required', 'string', 'max:100'],
            'kode_desa' => ['nullable', 'string', 'max:20'],
            'kode_pos' => ['nullable', 'string', 'max:10'],
            'sebutan_desa' => ['required', 'string', 'max:30'],
            'sebutan_kepala_desa' => ['required', 'string', 'max:50'],
            'sebutan_wilayah_dusun' => ['required', 'string', 'max:30'],
            'nama_kepala_desa' => ['nullable', 'string', 'max:120'],
            'nip_kepala_desa' => ['nullable', 'string', 'max:30'],
            'nama_kecamatan' => ['required', 'string', 'max:100'],
            'kode_kecamatan' => ['nullable', 'string', 'max:20'],
            'nama_camat' => ['nullable', 'string', 'max:120'],
            'nip_camat' => ['nullable', 'string', 'max:30'],
            'nama_kabupaten' => ['required', 'string', 'max:100'],
            'kode_kabupaten' => ['nullable', 'string', 'max:20'],
            'nama_provinsi' => ['required', 'string', 'max:100'],
            'kode_provinsi' => ['nullable', 'string', 'max:20'],
            'alamat_kantor' => ['nullable', 'string', 'max:500'],
            'email_desa' => ['nullable', 'email', 'max:120'],
            'telepon_desa' => ['nullable', 'string', 'max:30'],
            'whatsapp_desa' => ['nullable', 'string', 'max:30'],
            'website_desa' => ['nullable', 'string', 'max:150'],
            'visi' => ['nullable', 'string', 'max:1000'],
            'misi' => ['nullable', 'string', 'max:3000'],
            'tentang_desa' => ['nullable', 'string', 'max:3000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'social_links' => ['nullable', 'array'],
            'social_links.facebook' => ['nullable', 'string', 'max:200'],
            'social_links.instagram' => ['nullable', 'string', 'max:200'],
            'social_links.youtube' => ['nullable', 'string', 'max:200'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ], [
            'nama_desa.required' => 'Nama desa wajib diisi.',
            'nama_kecamatan.required' => 'Nama kecamatan wajib diisi.',
            'nama_kabupaten.required' => 'Nama kabupaten wajib diisi.',
            'nama_provinsi.required' => 'Nama provinsi wajib diisi.',
            'logo.image' => 'Logo harus berupa berkas gambar.',
            'logo.max' => 'Ukuran logo maksimal 2 MB.',
        ]);

        unset($validated['logo'], $validated['remove_logo']);

        $disk = Storage::disk('public_uploads');

        if ($request->boolean('remove_logo') && $profile->logo_path) {
            $disk->delete($profile->logo_path);
            $validated['logo_path'] = null;
        }

        if ($request->hasFile('logo')) {
            if ($profile->logo_path) {
                $disk->delete($profile->logo_path);
            }
            $validated['logo_path'] = $request->file('logo')->store('desa', 'public_uploads');
        }

        $profile->update($validated);
        VillageProfile::clearCache();

        return back()->with('success', 'Identitas desa berhasil disimpan.');
    }
}
