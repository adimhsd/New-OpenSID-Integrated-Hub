<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GalleryItem;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Gallery', [
            'items' => GalleryItem::query()
                ->orderBy('urut')
                ->orderByDesc('event_date')
                ->orderByDesc('id')
                ->paginate(12),
            'albums' => GalleryItem::query()->select('album')->distinct()->orderBy('album')->pluck('album'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'album' => ['required', 'string', 'max:100'],
            'caption' => ['nullable', 'string', 'max:400'],
            'event_date' => ['nullable', 'date'],
            'is_published' => ['boolean'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'title.required' => 'Judul foto wajib diisi.',
            'album.required' => 'Nama album wajib diisi.',
            'image.required' => 'Berkas foto wajib dipilih.',
            'image.max' => 'Ukuran foto maksimal 3 MB.',
        ]);

        $validated['image_path'] = ImageUploader::storeWebp($request->file('image'), 'galeri');
        unset($validated['image']);

        GalleryItem::query()->create($validated);

        return back()->with('success', 'Foto berhasil ditambahkan ke galeri.');
    }

    public function update(Request $request, GalleryItem $galleryItem): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'album' => ['required', 'string', 'max:100'],
            'caption' => ['nullable', 'string', 'max:400'],
            'event_date' => ['nullable', 'date'],
            'is_published' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        if ($request->hasFile('image')) {
            ImageUploader::delete($galleryItem->image_path);
            $validated['image_path'] = ImageUploader::storeWebp($request->file('image'), 'galeri');
        }
        unset($validated['image']);

        $galleryItem->update($validated);

        return back()->with('success', 'Data foto galeri berhasil diperbarui.');
    }

    public function destroy(GalleryItem $galleryItem): RedirectResponse
    {
        ImageUploader::delete($galleryItem->image_path);
        $galleryItem->delete();

        return back()->with('success', 'Foto galeri berhasil dihapus.');
    }
}
