<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dusun;
use App\Models\Family;
use App\Models\Household;
use App\Models\Resident;
use App\Models\Rt;
use App\Services\PopulationMutationService;
use App\Support\ImageUploader;
use App\Support\PopulationLookups;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResidentController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $dusunId = trim((string) $request->query('dusun_id', ''));
        $statusDasar = trim((string) $request->query('status_dasar', 'hidup'));
        $gender = trim((string) $request->query('jenis_kelamin', ''));
        $marital = trim((string) $request->query('status_kawin', ''));

        $residents = Resident::query()
            ->with(['family:id,no_kk', 'rt.rw.dusun', 'events' => fn ($q) => $q->limit(8)])
            ->when($statusDasar !== '' && $statusDasar !== 'all', fn ($q) => $q->where('status_dasar', $statusDasar))
            ->when($gender !== '', fn ($q) => $q->where('jenis_kelamin', $gender))
            ->when($marital !== '', fn ($q) => $q->where('status_kawin', $marital))
            ->when($dusunId !== '' && ctype_digit($dusunId), fn ($q) => $q->whereHas('rt.rw', fn ($rw) => $rw->where('dusun_id', (int) $dusunId)))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('nik', 'like', "%{$search}%")
                    ->orWhere('nama', 'like', "%{$search}%")
                    ->orWhereHas('family', fn ($f) => $f->where('no_kk', 'like', "%{$search}%"));
            }))
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        $rtOptions = Rt::query()
            ->with('rw.dusun')
            ->get()
            ->sortBy(fn (Rt $rt) => [$rt->rw?->dusun?->urut ?? 99, $rt->rw?->nomor ?? '', $rt->nomor])
            ->map(fn (Rt $rt) => [
                'id' => $rt->id,
                'label' => trim(($rt->rw?->dusun?->nama ?? '').' / RW '.($rt->rw?->nomor ?? '-').' / RT '.$rt->nomor),
            ])
            ->values();

        return Inertia::render('Admin/Population/Residents', [
            'residents' => $residents,
            'stats' => [
                'total_hidup' => Resident::query()->alive()->count(),
                'laki_laki' => Resident::query()->alive()->where('jenis_kelamin', 'L')->count(),
                'perempuan' => Resident::query()->alive()->where('jenis_kelamin', 'P')->count(),
                'tidak_tetap' => Resident::query()->alive()->where('status_penduduk', 'tidak_tetap')->count(),
                'non_aktif' => Resident::query()->where('status_dasar', '!=', 'hidup')->count(),
            ],
            'dusuns' => Dusun::query()->orderBy('urut')->orderBy('nama')->get(['id', 'nama']),
            'rts' => $rtOptions,
            'families' => Family::query()->orderBy('no_kk')->get(['id', 'no_kk', 'alamat', 'rt_id']),
            'lookups' => PopulationLookups::allForFrontend(),
            'filters' => [
                'search' => $search,
                'dusun_id' => $dusunId,
                'status_dasar' => $statusDasar,
                'jenis_kelamin' => $gender,
                'status_kawin' => $marital,
            ],
        ]);
    }

    public function store(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $this->validateResident($request);

        if ($request->hasFile('foto')) {
            $validated['foto_path'] = ImageUploader::storeWebp($request->file('foto'), 'penduduk', 600);
        }
        unset($validated['foto']);

        $validated['status_dasar'] = 'hidup';

        DB::transaction(function () use ($validated, $mutation) {
            $resident = Resident::query()->create($validated);

            if ($resident->family_id) {
                $family = Family::query()->find($resident->family_id);
                if ($family) {
                    $preferred = $resident->shdk === 'kepala_keluarga' ? $resident->id : null;
                    $mutation->syncFamilyHead($family, $preferred);
                }
            }
        });

        return back()->with('success', "Data penduduk {$validated['nama']} berhasil ditambahkan.");
    }

    public function update(Request $request, Resident $resident, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $this->validateResident($request, $resident->id);

        if ($request->hasFile('foto')) {
            ImageUploader::delete($resident->foto_path);
            $validated['foto_path'] = ImageUploader::storeWebp($request->file('foto'), 'penduduk', 600);
        }
        unset($validated['foto']);

        $oldFamilyId = $resident->family_id;

        DB::transaction(function () use ($resident, $validated, $oldFamilyId, $mutation) {
            $resident->update($validated);

            if ($oldFamilyId && $oldFamilyId !== $resident->family_id) {
                $oldFamily = Family::query()->find($oldFamilyId);
                if ($oldFamily) {
                    $mutation->syncFamilyHead($oldFamily);
                }
            }

            if ($resident->family_id) {
                $newFamily = Family::query()->find($resident->family_id);
                if ($newFamily) {
                    $preferred = $resident->shdk === 'kepala_keluarga' ? $resident->id : null;
                    $mutation->syncFamilyHead($newFamily, $preferred);
                }
            }
        });

        return back()->with('success', "Data penduduk {$resident->nama} berhasil diperbarui.");
    }

    public function destroy(Resident $resident, PopulationMutationService $mutation): RedirectResponse
    {
        if ($resident->letters()->exists()) {
            return back()->with('error', 'Penduduk tidak dapat dihapus karena memiliki arsip layanan surat. Gunakan fitur Mutasi untuk menonaktifkan status.');
        }

        $familyId = $resident->family_id;
        $householdId = $resident->household_id;

        DB::transaction(function () use ($resident, $familyId, $householdId, $mutation) {
            ImageUploader::delete($resident->foto_path);
            $resident->delete();

            if ($familyId && ($family = Family::query()->find($familyId))) {
                $mutation->syncFamilyHead($family);
            }
            if ($householdId && ($household = Household::query()->find($householdId))) {
                $mutation->syncHouseholdHead($household);
            }
        });

        return back()->with('success', 'Data penduduk berhasil dihapus.');
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $statusDasar = trim((string) $request->query('status_dasar', 'hidup'));
        $dusunId = trim((string) $request->query('dusun_id', ''));
        $search = trim((string) $request->query('search', ''));

        $rows = Resident::query()
            ->with(['family:id,no_kk', 'rt.rw.dusun'])
            ->when($statusDasar !== '' && $statusDasar !== 'all', fn ($q) => $q->where('status_dasar', $statusDasar))
            ->when($dusunId !== '' && ctype_digit($dusunId), fn ($q) => $q->whereHas('rt.rw', fn ($rw) => $rw->where('dusun_id', (int) $dusunId)))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('nik', 'like', "%{$search}%")->orWhere('nama', 'like', "%{$search}%");
            }))
            ->orderBy('nama')
            ->get();

        $filename = 'data-penduduk-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            // UTF-8 BOM agar Microsoft Excel langsung membaca karakter dengan benar
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'NIK', 'No_KK', 'Nama', 'SHDK', 'JK', 'Tempat_Lahir', 'Tanggal_Lahir',
                'Agama', 'Pendidikan', 'Pekerjaan', 'Status_Kawin', 'Gol_Darah',
                'Dusun', 'RW', 'RT', 'Alamat', 'Status_Dasar',
            ]);

            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->nik,
                    $r->family?->no_kk ?? '',
                    $r->nama,
                    $r->shdk,
                    $r->jenis_kelamin,
                    $r->tempat_lahir,
                    $r->tanggal_lahir?->format('Y-m-d') ?? '',
                    $r->agama,
                    $r->pendidikan,
                    $r->pekerjaan,
                    $r->status_kawin,
                    $r->golongan_darah,
                    $r->rt?->rw?->dusun?->nama ?? '',
                    $r->rt?->rw?->nomor ?? '',
                    $r->rt?->nomor ?? '',
                    $r->alamat ?? '',
                    $r->status_dasar,
                ]);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function downloadTemplate(): StreamedResponse
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'NIK', 'No_KK', 'Nama', 'SHDK', 'JK', 'Tempat_Lahir', 'Tanggal_Lahir',
                'Agama', 'Pendidikan', 'Pekerjaan', 'Status_Kawin', 'Gol_Darah',
                'Dusun', 'RW', 'RT', 'Alamat',
            ]);
            fputcsv($out, [
                '3208100101950099', '3208100101240099', 'Contoh Warga', 'kepala_keluarga', 'L',
                'Kuningan', '1995-01-01', 'ISLAM', 'SLTA/SEDERAJAT', 'WIRASWASTA',
                'KAWIN', 'O', 'Dusun Manis', '001', '001', 'RT 001/RW 001 Dusun Manis',
            ]);
            fclose($out);
        }, 'template-impor-penduduk.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function importCsv(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ], [
            'file.required' => 'Berkas CSV wajib dipilih.',
            'file.mimes' => 'Format berkas harus CSV (.csv).',
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        if ($handle === false) {
            return back()->with('error', 'Berkas CSV tidak dapat dibaca.');
        }

        $header = fgetcsv($handle);
        if (! $header) {
            fclose($handle);

            return back()->with('error', 'Berkas CSV kosong.');
        }

        // Bersihkan UTF-8 BOM pada kolom pertama
        $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $header[0]) ?? '';
        $cols = array_map(fn ($h) => strtolower(trim((string) $h)), $header);

        $rtIndex = Rt::query()->with('rw.dusun')->get()->keyBy(function (Rt $rt) {
            return strtolower(trim($rt->rw?->dusun?->nama ?? '')).'|'.trim($rt->rw?->nomor ?? '').'|'.trim($rt->nomor);
        });
        $fallbackRtId = Rt::query()->value('id');

        $imported = 0;
        $skipped = 0;
        $touchedFamilies = [];

        DB::transaction(function () use ($handle, $cols, $rtIndex, $fallbackRtId, &$imported, &$skipped, &$touchedFamilies) {
            while (($row = fgetcsv($handle)) !== false) {
                $data = [];
                foreach ($cols as $i => $key) {
                    $data[$key] = trim((string) ($row[$i] ?? ''));
                }

                $nik = preg_replace('/\D+/', '', $data['nik'] ?? '') ?? '';
                $nama = $data['nama'] ?? '';
                if (strlen($nik) !== 16 || $nama === '') {
                    $skipped++;

                    continue;
                }

                $dusunKey = strtolower($data['dusun'] ?? '');
                $rtKey = "{$dusunKey}|".($data['rw'] ?? '').'|'.($data['rt'] ?? '');
                $rtId = $rtIndex->get($rtKey)?->id ?? $fallbackRtId;

                $familyId = null;
                $noKk = preg_replace('/\D+/', '', $data['no_kk'] ?? '') ?? '';
                if (strlen($noKk) === 16) {
                    $family = Family::query()->firstOrCreate(
                        ['no_kk' => $noKk],
                        [
                            'rt_id' => $rtId,
                            'alamat' => $data['alamat'] ?: null,
                            'is_active' => true,
                        ]
                    );
                    $familyId = $family->id;
                    $touchedFamilies[$familyId] = $family;
                }

                $jk = strtoupper(substr($data['jk'] ?? 'L', 0, 1));
                $jk = in_array($jk, ['L', 'P'], true) ? $jk : 'L';
                $shdk = strtolower($data['shdk'] ?? 'lainnya');
                $shdk = array_key_exists($shdk, PopulationLookups::SHDK) ? $shdk : 'lainnya';

                $rawBirth = $data['tanggal_lahir'] ?? '';
                $birthTs = $rawBirth !== '' ? strtotime($rawBirth) : false;
                $birthDate = $birthTs !== false ? date('Y-m-d', $birthTs) : '1990-01-01';

                Resident::query()->updateOrCreate(
                    ['nik' => $nik],
                    [
                        'nama' => $nama,
                        'family_id' => $familyId,
                        'shdk' => $shdk,
                        'rt_id' => $rtId,
                        'jenis_kelamin' => $jk,
                        'tempat_lahir' => $data['tempat_lahir'] ?: 'Kuningan',
                        'tanggal_lahir' => $birthDate,
                        'agama' => strtoupper($data['agama'] ?: 'ISLAM'),
                        'pendidikan' => strtoupper($data['pendidikan'] ?: 'SLTA/SEDERAJAT'),
                        'pekerjaan' => strtoupper($data['pekerjaan'] ?: 'BELUM/TIDAK BEKERJA'),
                        'status_kawin' => strtoupper($data['status_kawin'] ?: 'BELUM KAWIN'),
                        'golongan_darah' => strtoupper($data['gol_darah'] ?: 'TIDAK TAHU'),
                        'alamat' => $data['alamat'] ?: null,
                        'status_dasar' => 'hidup',
                    ]
                );
                $imported++;
            }
        });

        fclose($handle);

        foreach ($touchedFamilies as $family) {
            $mutation->syncFamilyHead($family);
        }

        return back()->with('success', "Impor selesai: {$imported} penduduk berhasil disimpan, {$skipped} baris dilewati.");
    }

    /**
     * @return array<string, mixed>
     */
    private function validateResident(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'nik' => ['required', 'digits:16', Rule::unique('residents', 'nik')->ignore($ignoreId)],
            'nama' => ['required', 'string', 'max:150'],
            'family_id' => ['nullable', 'exists:families,id'],
            'shdk' => ['required', Rule::in(array_keys(PopulationLookups::SHDK))],
            'rt_id' => ['nullable', 'exists:rts,id'],
            'jenis_kelamin' => ['required', Rule::in(['L', 'P'])],
            'tempat_lahir' => ['required', 'string', 'max:100'],
            'tanggal_lahir' => ['required', 'date'],
            'agama' => ['required', Rule::in(PopulationLookups::RELIGIONS)],
            'pendidikan' => ['required', 'string', 'max:60'],
            'pekerjaan' => ['required', 'string', 'max:80'],
            'status_kawin' => ['required', Rule::in(PopulationLookups::MARITAL_STATUSES)],
            'golongan_darah' => ['required', 'string', 'max:15'],
            'kewarganegaraan' => ['required', Rule::in(PopulationLookups::CITIZENSHIPS)],
            'nama_ayah' => ['nullable', 'string', 'max:150'],
            'nik_ayah' => ['nullable', 'digits:16'],
            'nama_ibu' => ['nullable', 'string', 'max:150'],
            'nik_ibu' => ['nullable', 'digits:16'],
            'alamat' => ['nullable', 'string', 'max:300'],
            'telepon' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:120'],
            'status_penduduk' => ['required', Rule::in(array_keys(PopulationLookups::RESIDENT_TYPES))],
            'catatan' => ['nullable', 'string', 'max:1000'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'nik.required' => 'NIK wajib diisi.',
            'nik.digits' => 'NIK harus tepat 16 digit angka.',
            'nik.unique' => 'NIK sudah terdaftar pada sistem.',
            'nama.required' => 'Nama lengkap wajib diisi.',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
        ]);
    }
}
