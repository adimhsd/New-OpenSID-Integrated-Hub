<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VillageProfile;
use App\Support\GoogleMapsHelper;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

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
            'office_maps_url' => ['nullable', 'string', 'max:2000'],
            'area_maps_url' => ['nullable', 'string', 'max:2000'],
            'social_links' => ['nullable', 'array'],
            'social_links.facebook' => ['nullable', 'string', 'max:200'],
            'social_links.instagram' => ['nullable', 'string', 'max:200'],
            'social_links.youtube' => ['nullable', 'string', 'max:200'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
            'hero_slides' => ['nullable', 'array', 'max:3'],
            'hero_slides.*.title' => ['nullable', 'string', 'max:120'],
            'hero_slides.*.caption' => ['nullable', 'string', 'max:220'],
            'hero_slides.*.remove' => ['nullable', 'boolean'],
            'hero_slides.*.image' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
        ], [
            'nama_desa.required' => 'Nama desa wajib diisi.',
            'nama_kecamatan.required' => 'Nama kecamatan wajib diisi.',
            'nama_kabupaten.required' => 'Nama kabupaten wajib diisi.',
            'nama_provinsi.required' => 'Nama provinsi wajib diisi.',
            'logo.image' => 'Logo harus berupa berkas gambar.',
            'logo.max' => 'Ukuran logo maksimal 2 MB.',
            'hero_slides.*.image.image' => 'Foto slider harus berupa berkas gambar.',
            'hero_slides.*.image.max' => 'Ukuran foto slider maksimal 4 MB per foto.',
        ]);

        unset($validated['logo'], $validated['remove_logo'], $validated['hero_slides']);

        foreach (['office_maps_url', 'area_maps_url'] as $field) {
            try {
                $validated[$field] = GoogleMapsHelper::normalizeInput($request->input($field));
            } catch (InvalidArgumentException $e) {
                throw ValidationException::withMessages([$field => $e->getMessage()]);
            }
        }

        if ($validated['office_maps_url'] && blank($validated['latitude'] ?? null) && blank($validated['longitude'] ?? null)) {
            $coords = GoogleMapsHelper::extractCoords($validated['office_maps_url']);
            if ($coords) {
                $validated['latitude'] = $coords['lat'];
                $validated['longitude'] = $coords['lng'];
            }
        }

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

        $existingSlides = is_array($profile->hero_slides) ? $profile->hero_slides : [];
        $rawSlides = $request->input('hero_slides', []);
        $slides = [];
        for ($i = 0; $i < 3; $i++) {
            $old = is_array($existingSlides[$i] ?? null) ? $existingSlides[$i] : [];
            $oldPath = ! empty($old['path']) && is_string($old['path']) ? $old['path'] : null;
            $input = is_array($rawSlides[$i] ?? null) ? $rawSlides[$i] : [];
            $path = $oldPath;

            if ($request->boolean("hero_slides.{$i}.remove") && $oldPath) {
                ImageUploader::delete($oldPath);
                $path = null;
            }

            if ($request->hasFile("hero_slides.{$i}.image")) {
                if ($oldPath && $path === $oldPath) {
                    ImageUploader::delete($oldPath);
                }
                $path = ImageUploader::storeWebp($request->file("hero_slides.{$i}.image"), 'slider', 1600);
            }

            $title = trim((string) ($input['title'] ?? ''));
            $caption = trim((string) ($input['caption'] ?? ''));
            $slides[] = [
                'path' => $path,
                'title' => $title !== '' ? $title : null,
                'caption' => $caption !== '' ? $caption : null,
            ];
        }
        $validated['hero_slides'] = $slides;

        $profile->update($validated);
        VillageProfile::clearCache();

        return back()->with('success', 'Identitas desa berhasil disimpan.');
    }
}
