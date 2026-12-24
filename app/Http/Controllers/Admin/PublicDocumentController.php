<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PublicDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PublicDocumentController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Documents', [
            'documents' => PublicDocument::query()
                ->orderByDesc('year')
                ->orderByDesc('id')
                ->paginate(12),
            'categories' => collect(PublicDocument::PPID_CATEGORIES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'types' => collect(PublicDocument::DOCUMENT_TYPES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1000'],
            'ppid_category' => ['required', Rule::in(array_keys(PublicDocument::PPID_CATEGORIES))],
            'document_type' => ['required', Rule::in(array_keys(PublicDocument::DOCUMENT_TYPES))],
            'nomor_dokumen' => ['nullable', 'string', 'max:80'],
            'year' => ['required', 'integer', 'min:1990', 'max:2100'],
            'is_published' => ['boolean'],
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:10240'],
        ], [
            'title.required' => 'Judul dokumen wajib diisi.',
            'file.required' => 'Berkas dokumen wajib diunggah.',
            'file.max' => 'Ukuran berkas maksimal 10 MB.',
        ]);

        $file = $request->file('file');
        $path = $file->store('dokumen', 'local');

        unset($validated['file']);
        $validated['file_path'] = $path;
        $validated['original_name'] = $file->getClientOriginalName();
        $validated['file_size'] = $file->getSize();
        $validated['file_ext'] = strtolower($file->getClientOriginalExtension());
        $validated['published_at'] = $request->boolean('is_published') ? now()->toDateString() : null;

        PublicDocument::query()->create($validated);

        return back()->with('success', 'Dokumen informasi publik berhasil diunggah.');
    }

    public function update(Request $request, PublicDocument $document): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1000'],
            'ppid_category' => ['required', Rule::in(array_keys(PublicDocument::PPID_CATEGORIES))],
            'document_type' => ['required', Rule::in(array_keys(PublicDocument::DOCUMENT_TYPES))],
            'nomor_dokumen' => ['nullable', 'string', 'max:80'],
            'year' => ['required', 'integer', 'min:1990', 'max:2100'],
            'is_published' => ['boolean'],
            'file' => ['nullable', 'file', 'mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png', 'max:10240'],
        ]);

        if ($request->hasFile('file')) {
            Storage::disk('local')->delete($document->file_path);
            $file = $request->file('file');
            $validated['file_path'] = $file->store('dokumen', 'local');
            $validated['original_name'] = $file->getClientOriginalName();
            $validated['file_size'] = $file->getSize();
            $validated['file_ext'] = strtolower($file->getClientOriginalExtension());
        }

        unset($validated['file']);
        if ($request->boolean('is_published') && ! $document->published_at) {
            $validated['published_at'] = now()->toDateString();
        }

        $document->update($validated);

        return back()->with('success', 'Dokumen informasi publik berhasil diperbarui.');
    }

    public function destroy(PublicDocument $document): RedirectResponse
    {
        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return back()->with('success', 'Dokumen berhasil dihapus.');
    }
}
