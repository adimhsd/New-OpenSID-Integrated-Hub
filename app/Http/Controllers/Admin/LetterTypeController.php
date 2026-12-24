<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LetterType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LetterTypeController extends Controller
{
    public const BASE_PLACEHOLDERS = [
        'nama', 'nik', 'no_kk', 'tempat_lahir', 'tanggal_lahir', 'umur', 'jenis_kelamin', 'agama', 'pekerjaan',
        'pendidikan', 'status_kawin', 'kewarganegaraan', 'alamat', 'rt', 'rw', 'dusun', 'keperluan', 'nomor_surat',
        'tanggal_surat', 'nama_surat', 'sebutan_desa', 'nama_desa', 'nama_kecamatan', 'nama_kabupaten', 'nama_provinsi',
        'sebutan_kepala_desa',
    ];

    public function index(): Response
    {
        return Inertia::render('Admin/Letters/Types', [
            'types' => LetterType::query()->withCount('letters')->orderBy('name')->get(),
            'placeholders' => self::BASE_PLACEHOLDERS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateType($request);
        $data['slug'] = $this->uniqueSlug($data['name']);
        LetterType::query()->create($data);

        return back()->with('success', 'Format surat berhasil ditambahkan.');
    }

    public function update(Request $request, LetterType $letterType): RedirectResponse
    {
        $letterType->update($this->validateType($request));

        return back()->with('success', 'Format surat berhasil diperbarui.');
    }

    public function destroy(LetterType $letterType): RedirectResponse
    {
        if ($letterType->letters()->exists()) {
            return back()->with('error', 'Format surat sudah dipakai. Nonaktifkan saja agar arsip surat tetap utuh.');
        }
        $letterType->delete();

        return back()->with('success', 'Format surat berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateType(Request $request): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'classification_code' => ['required', 'string', 'max:20', 'regex:/^[0-9A-Za-z.\-]+$/'],
            'template' => ['required', 'string', 'max:60000'],
            'extra_fields' => ['nullable', 'array', 'max:15'],
            'extra_fields.*.key' => ['required', 'string', 'max:40', 'regex:/^[a-z][a-z0-9_]*$/', Rule::notIn(self::BASE_PLACEHOLDERS), 'distinct'],
            'extra_fields.*.label' => ['required', 'string', 'max:80'],
            'extra_fields.*.required' => ['boolean'],
            'requirements' => ['nullable', 'string', 'max:2000'],
            'is_mandiri_enabled' => ['boolean'],
            'is_active' => ['boolean'],
        ], [
            'extra_fields.*.key.regex' => 'Kode isian hanya huruf kecil, angka, dan garis bawah (diawali huruf).',
            'extra_fields.*.key.not_in' => 'Kode isian bentrok dengan kode bawaan sistem.',
            'classification_code.regex' => 'Kode klasifikasi hanya boleh huruf, angka, titik, atau strip.',
        ]);
        $validated['extra_fields'] = array_values($validated['extra_fields'] ?? []);

        return $validated;
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        for ($i = 2; LetterType::query()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
