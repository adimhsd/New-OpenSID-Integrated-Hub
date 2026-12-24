<?php

namespace App\Http\Controllers;

use App\Models\Letter;
use App\Models\LetterType;
use App\Models\Resident;
use App\Models\VillageProfile;
use App\Services\LetterService;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class MandiriController extends Controller
{
    private const SESSION_KEY = 'mandiri_resident_id';

    public function index(Request $request): Response
    {
        $resident = $this->currentResident($request, false);
        if (! $resident) {
            $village = VillageProfile::current();

            return Inertia::render('Mandiri/Login')->withViewData([
                'seo' => ['title' => "Layanan Mandiri Warga — {$village->sebutan_desa} {$village->nama_desa}"],
            ]);
        }

        $resident->load(['rt.rw.dusun', 'family.livingMembers:id,family_id,nama,shdk,jenis_kelamin,tanggal_lahir']);

        return Inertia::render('Mandiri/Dashboard', [
            'resident' => [
                'nama' => $resident->nama,
                'nik' => $resident->nik,
                'no_kk' => $resident->family?->no_kk,
                'ttl' => $resident->tempat_lahir.', '.$resident->tanggal_lahir?->format('d-m-Y'),
                'jenis_kelamin' => $resident->jenis_kelamin,
                'agama' => $resident->agama,
                'pekerjaan' => $resident->pekerjaan,
                'status_kawin' => $resident->status_kawin,
                'alamat' => $resident->alamat,
                'wilayah' => $resident->wilayah_label,
                'family' => $resident->family?->livingMembers->map(fn ($m) => ['nama' => $m->nama, 'shdk' => $m->shdk_label, 'umur' => $m->age])->values(),
            ],
            'letters' => Letter::query()->with('type:id,name')->where('resident_id', $resident->id)->latest()
                ->get(['id', 'letter_type_id', 'status', 'purpose', 'number', 'rejection_reason', 'issued_at', 'created_at']),
            'letterTypes' => LetterType::query()->active()->where('is_mandiri_enabled', true)->orderBy('name')
                ->get(['id', 'name', 'extra_fields', 'requirements']),
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'nik' => ['required', 'digits:16'],
            'pin' => ['required', 'digits:6'],
        ], ['nik.digits' => 'NIK harus 16 digit.', 'pin.digits' => 'PIN harus 6 digit angka.']);

        $key = 'mandiri|'.$credentials['nik'].'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages(['nik' => 'Terlalu banyak percobaan. Coba lagi dalam '.RateLimiter::availableIn($key).' detik.']);
        }

        $resident = Resident::query()->alive()->where('nik', $credentials['nik'])->first();
        if (! $resident || ! $resident->mandiri_pin || ! Hash::check($credentials['pin'], $resident->mandiri_pin)) {
            RateLimiter::hit($key, 300);
            throw ValidationException::withMessages(['nik' => 'NIK atau PIN tidak cocok, atau akun Layanan Mandiri belum diaktifkan oleh operator desa.']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();
        $request->session()->put(self::SESSION_KEY, $resident->id);

        return redirect()->route('layanan-mandiri.index');
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget(self::SESSION_KEY);
        $request->session()->regenerateToken();

        return redirect()->route('layanan-mandiri.index');
    }

    public function storeLetter(Request $request): RedirectResponse
    {
        $resident = $this->currentResident($request);
        $validated = $request->validate([
            'letter_type_id' => ['required', Rule::exists('letter_types', 'id')->where('is_active', true)->where('is_mandiri_enabled', true)],
            'purpose' => ['required', 'string', 'max:300'],
            'form_data' => ['nullable', 'array'],
            'attachments' => ['nullable', 'array', 'max:3'],
            'attachments.*' => ['file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:2048'],
        ], [
            'purpose.required' => 'Keperluan wajib diisi.',
            'attachments.max' => 'Maksimal 3 berkas syarat.',
            'attachments.*.mimes' => 'Berkas syarat harus JPG, PNG, WEBP, atau PDF.',
            'attachments.*.max' => 'Ukuran tiap berkas maksimal 2 MB.',
        ]);

        $type = LetterType::query()->findOrFail($validated['letter_type_id']);
        $request->validate($type->extraFieldRules());

        if (Letter::query()->where('resident_id', $resident->id)->where('status', 'diajukan')->count() >= 5) {
            throw ValidationException::withMessages(['letter_type_id' => 'Anda masih memiliki 5 permohonan yang belum diproses.']);
        }

        // Berkas syarat disimpan di disk privat (bukan public/uploads) karena berisi data pribadi
        $paths = [];
        foreach ($request->file('attachments', []) as $file) {
            $paths[] = $file->store("surat-syarat/{$resident->id}", 'local');
        }

        $formData = [];
        foreach ($type->extra_fields ?? [] as $field) {
            $formData[$field['key']] = (string) $request->input("form_data.{$field['key']}", '');
        }

        Letter::query()->create([
            'letter_type_id' => $type->id,
            'resident_id' => $resident->id,
            'source' => 'mandiri',
            'status' => 'diajukan',
            'purpose' => $validated['purpose'],
            'form_data' => $formData,
            'attachments' => $paths,
        ]);

        return back()->with('success', 'Permohonan surat terkirim. Pantau statusnya di halaman ini.');
    }

    public function download(Request $request, Letter $letter, LetterService $service): HttpResponse
    {
        $resident = $this->currentResident($request);
        // Anti-IDOR: warga hanya dapat mengunduh surat miliknya yang sudah terbit
        abort_unless($letter->resident_id === $resident->id && $letter->status === 'selesai', 404);

        return $service->pdf($letter, true);
    }

    public function updatePin(Request $request): RedirectResponse
    {
        $resident = $this->currentResident($request);
        $validated = $request->validate([
            'current_pin' => ['required', 'digits:6'],
            'pin' => ['required', 'digits:6', 'confirmed', 'different:current_pin'],
        ], [
            'pin.digits' => 'PIN baru harus 6 digit angka.',
            'pin.confirmed' => 'Konfirmasi PIN tidak sama.',
            'pin.different' => 'PIN baru harus berbeda dari PIN lama.',
        ]);

        if (! Hash::check($validated['current_pin'], $resident->mandiri_pin)) {
            throw ValidationException::withMessages(['current_pin' => 'PIN lama tidak sesuai.']);
        }
        $resident->forceFill(['mandiri_pin' => Hash::make($validated['pin'])])->save();

        return back()->with('success', 'PIN berhasil diganti.');
    }

    private function currentResident(Request $request, bool $required = true): ?Resident
    {
        $id = $request->session()->get(self::SESSION_KEY);
        $resident = $id ? Resident::query()->alive()->find($id) : null;

        if (! $resident) {
            $request->session()->forget(self::SESSION_KEY);
            if ($required) {
                throw new HttpResponseException(redirect()->route('layanan-mandiri.index'));
            }
        }

        return $resident;
    }
}
