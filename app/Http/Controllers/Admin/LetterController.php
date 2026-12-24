<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Letter;
use App\Models\LetterType;
use App\Models\Resident;
use App\Models\VillageOfficial;
use App\Services\LetterService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LetterController extends Controller
{
    public function __construct(private LetterService $service) {}

    public function index(Request $request): Response
    {
        $status = $request->query('status');

        return Inertia::render('Admin/Letters/Index', [
            'letters' => Letter::query()
                ->with(['type:id,name', 'resident:id,nik,nama', 'processor:id,name'])
                ->when(array_key_exists((string) $status, Letter::STATUSES), fn ($q) => $q->where('status', $status))
                ->latest()
                ->paginate(15)
                ->withQueryString()
                ->through(fn (Letter $l) => [
                    ...$l->toArray(),
                    'verify_url' => $l->verification_token ? route('letters.verify', $l->verification_token) : null,
                ]),
            'status' => $status,
            'statuses' => Letter::STATUSES,
            'counts' => Letter::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
            'letterTypes' => LetterType::query()->active()->orderBy('name')->get(['id', 'name', 'extra_fields']),
            'signers' => VillageOfficial::query()->where('is_active', true)->whereIn('signing_role', ['kades', 'sekdes_an', 'ub'])
                ->orderBy('urut')->get(['id', 'name', 'jabatan', 'signing_role']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'letter_type_id' => ['required', Rule::exists('letter_types', 'id')->where('is_active', true)],
            'nik' => ['required', 'digits:16'],
            'purpose' => ['required', 'string', 'max:300'],
            'form_data' => ['nullable', 'array'],
        ], ['nik.digits' => 'NIK harus 16 digit.', 'purpose.required' => 'Keperluan wajib diisi.']);

        $type = LetterType::query()->findOrFail($validated['letter_type_id']);
        $request->validate($type->extraFieldRules());

        $resident = Resident::query()->alive()->where('nik', $validated['nik'])->first();
        if (! $resident) {
            throw ValidationException::withMessages(['nik' => 'Penduduk aktif dengan NIK tersebut tidak ditemukan.']);
        }

        // Surat yang dibuat operator dianggap sudah diverifikasi
        Letter::query()->create([
            'letter_type_id' => $type->id,
            'resident_id' => $resident->id,
            'source' => 'admin',
            'status' => 'diverifikasi',
            'purpose' => $validated['purpose'],
            'form_data' => $this->onlyDefinedFields($type, $request->input('form_data', [])),
            'verified_at' => now(),
            'processed_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Surat dibuat dan siap diterbitkan.');
    }

    public function verify(Request $request, Letter $letter): RedirectResponse
    {
        abort_unless($letter->status === 'diajukan', 422, 'Hanya permohonan berstatus diajukan yang dapat diverifikasi.');
        $letter->update(['status' => 'diverifikasi', 'verified_at' => now(), 'processed_by' => $request->user()->id]);

        return back()->with('success', 'Permohonan surat diverifikasi.');
    }

    public function issue(Request $request, Letter $letter): RedirectResponse
    {
        $validated = $request->validate(['signer_official_id' => ['required', 'integer', 'exists:village_officials,id']]);
        if ($letter->status !== 'diverifikasi') {
            throw ValidationException::withMessages(['signer_official_id' => 'Surat harus diverifikasi sebelum diterbitkan.']);
        }

        try {
            $this->service->issue($letter, VillageOfficial::query()->findOrFail($validated['signer_official_id']), $request->user());
        } catch (InvalidArgumentException $e) {
            throw ValidationException::withMessages(['signer_official_id' => $e->getMessage()]);
        }

        return back()->with('success', "Surat terbit dengan nomor {$letter->number}.");
    }

    public function reject(Request $request, Letter $letter): RedirectResponse
    {
        $validated = $request->validate(['rejection_reason' => ['required', 'string', 'max:300']], ['rejection_reason.required' => 'Alasan penolakan wajib diisi.']);
        abort_if(in_array($letter->status, ['selesai', 'ditolak'], true), 422, 'Surat ini sudah diproses.');

        $letter->update(['status' => 'ditolak', 'rejection_reason' => $validated['rejection_reason'], 'processed_by' => $request->user()->id]);

        return back()->with('success', 'Permohonan surat ditolak.');
    }

    public function pdf(Letter $letter): HttpResponse
    {
        return $this->service->pdf($letter);
    }

    public function attachment(Letter $letter, int $index): StreamedResponse
    {
        $path = $letter->attachments[$index] ?? null;
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->download($path);
    }

    public function destroy(Letter $letter): RedirectResponse
    {
        // Surat terbit adalah arsip resmi bernomor: tidak boleh dihapus
        abort_if($letter->status === 'selesai', 422, 'Surat yang sudah terbit tidak dapat dihapus.');
        foreach ($letter->attachments ?? [] as $path) {
            Storage::disk('local')->delete($path);
        }
        $letter->delete();

        return back()->with('success', 'Permohonan surat dihapus.');
    }

    public function resetPin(Request $request): RedirectResponse
    {
        $validated = $request->validate(['nik' => ['required', 'digits:16']], ['nik.digits' => 'NIK harus 16 digit.']);
        $resident = Resident::query()->alive()->where('nik', $validated['nik'])->first();
        if (! $resident) {
            throw ValidationException::withMessages(['nik' => 'Penduduk aktif dengan NIK tersebut tidak ditemukan.']);
        }

        $pin = (string) random_int(100000, 999999);
        $resident->forceFill(['mandiri_pin' => Hash::make($pin)])->save();

        // PIN hanya ditampilkan sekali lewat flash; yang tersimpan di DB hanya hash
        return back()->with('success', "PIN Layanan Mandiri untuk {$resident->nama}: {$pin}. Serahkan langsung kepada warga.");
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array<string, string>
     */
    private function onlyDefinedFields(LetterType $type, array $input): array
    {
        $data = [];
        foreach ($type->extra_fields ?? [] as $field) {
            if (isset($input[$field['key']])) {
                $data[$field['key']] = (string) $input[$field['key']];
            }
        }

        return $data;
    }
}
