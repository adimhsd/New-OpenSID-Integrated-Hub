<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VillageOfficial;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OfficialController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Officials', [
            'officials' => VillageOfficial::query()
                ->orderBy('unit')
                ->orderBy('urut')
                ->orderBy('id')
                ->get(),
            'units' => collect(VillageOfficial::UNITS)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'signingRoles' => collect(VillageOfficial::SIGNING_ROLES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateOfficial($request);
        if ($request->hasFile('photo')) {
            $validated['photo_path'] = ImageUploader::storeWebp($request->file('photo'), 'perangkat', 800);
        }
        unset($validated['photo'], $validated['remove_photo']);

        VillageOfficial::query()->create($validated);

        return back()->with('success', 'Data perangkat desa berhasil ditambahkan.');
    }

    public function update(Request $request, VillageOfficial $official): RedirectResponse
    {
        $validated = $this->validateOfficial($request);

        if ($request->boolean('remove_photo')) {
            ImageUploader::delete($official->photo_path);
            $validated['photo_path'] = null;
        }

        if ($request->hasFile('photo')) {
            ImageUploader::delete($official->photo_path);
            $validated['photo_path'] = ImageUploader::storeWebp($request->file('photo'), 'perangkat', 800);
        }
        unset($validated['photo'], $validated['remove_photo']);

        $official->update($validated);

        return back()->with('success', 'Data perangkat desa berhasil diperbarui.');
    }

    public function destroy(VillageOfficial $official): RedirectResponse
    {
        ImageUploader::delete($official->photo_path);
        $official->delete();

        return back()->with('success', 'Data perangkat desa berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateOfficial(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'jabatan' => ['required', 'string', 'max:120'],
            'unit' => ['required', Rule::in(array_keys(VillageOfficial::UNITS))],
            'nip' => ['nullable', 'string', 'max:35'],
            'niap' => ['nullable', 'string', 'max:35'],
            'pendidikan' => ['nullable', 'string', 'max:50'],
            'telepon' => ['nullable', 'string', 'max:30'],
            'signing_role' => ['required', Rule::in(array_keys(VillageOfficial::SIGNING_ROLES))],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
            'is_active' => ['boolean'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_photo' => ['nullable', 'boolean'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'jabatan.required' => 'Jabatan wajib diisi.',
            'photo.max' => 'Ukuran foto maksimal 2 MB.',
        ]);
    }
}
