<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DevelopmentProject;
use App\Models\DevelopmentProjectPhoto;
use App\Models\Dusun;
use App\Models\VillageProfile;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DevelopmentProjectController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Development', [
            'projects' => DevelopmentProject::query()->with(['dusun:id,nama', 'photos'])
                ->orderByDesc('year')->orderBy('name')->paginate(15),
            'dusuns' => Dusun::query()->orderBy('urut')->get(['id', 'nama']),
            'budgetSources' => DevelopmentProject::BUDGET_SOURCES,
            'center' => [VillageProfile::current()->latitude ?? -6.9175, VillageProfile::current()->longitude ?? 108.485],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        DevelopmentProject::query()->create($this->validateProject($request));

        return back()->with('success', 'Kegiatan pembangunan berhasil ditambahkan.');
    }

    public function update(Request $request, DevelopmentProject $project): RedirectResponse
    {
        $project->update($this->validateProject($request));

        return back()->with('success', 'Kegiatan pembangunan berhasil diperbarui.');
    }

    public function destroy(DevelopmentProject $project): RedirectResponse
    {
        foreach ($project->photos as $photo) {
            ImageUploader::delete($photo->image_path);
        }
        $project->delete();

        return back()->with('success', 'Kegiatan pembangunan berhasil dihapus.');
    }

    public function storePhoto(Request $request, DevelopmentProject $project): RedirectResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'progress' => ['required', 'integer', 'between:0,100'],
            'caption' => ['nullable', 'string', 'max:200'],
            'taken_at' => ['nullable', 'date'],
        ], ['image.required' => 'Foto dokumentasi wajib dipilih.']);

        $project->photos()->create([
            'image_path' => ImageUploader::storeWebp($request->file('image'), 'pembangunan'),
            'progress' => $validated['progress'],
            'caption' => $validated['caption'] ?? null,
            'taken_at' => $validated['taken_at'] ?? null,
        ]);

        // Progres kegiatan mengikuti dokumentasi terbaru bila lebih tinggi
        if ($validated['progress'] > $project->progress) {
            $project->update(['progress' => $validated['progress']]);
        }

        return back()->with('success', 'Foto progres berhasil diunggah.');
    }

    public function destroyPhoto(DevelopmentProjectPhoto $photo): RedirectResponse
    {
        ImageUploader::delete($photo->image_path);
        $photo->delete();

        return back()->with('success', 'Foto progres berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProject(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:3000'],
            'dusun_id' => ['nullable', 'integer', 'exists:dusuns,id'],
            'location' => ['nullable', 'string', 'max:200'],
            'year' => ['required', 'integer', 'between:2000,2100'],
            'budget_source' => ['required', Rule::in(DevelopmentProject::BUDGET_SOURCES)],
            'budget' => ['required', 'integer', 'min:0', 'max:999999999999999'],
            'volume' => ['nullable', 'string', 'max:100'],
            'implementer' => ['nullable', 'string', 'max:150'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'progress' => ['required', 'integer', 'between:0,100'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90', 'required_with:longitude'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180', 'required_with:latitude'],
            'is_published' => ['boolean'],
        ], [
            'name.required' => 'Nama kegiatan wajib diisi.',
            'progress.between' => 'Progres harus di antara 0 sampai 100 persen.',
            'end_date.after_or_equal' => 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
        ]);
    }
}
