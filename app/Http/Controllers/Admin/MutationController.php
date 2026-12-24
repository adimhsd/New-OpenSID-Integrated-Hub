<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Family;
use App\Models\Resident;
use App\Models\ResidentEvent;
use App\Models\Rt;
use App\Services\PopulationMutationService;
use App\Support\MonthlyPopulationReport;
use App\Support\PopulationLookups;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MutationController extends Controller
{
    public function index(Request $request): Response
    {
        $eventType = trim((string) $request->query('event_type', ''));
        $search = trim((string) $request->query('search', ''));
        $year = max(2000, min(2100, (int) $request->query('tahun', now()->year)));
        $month = max(1, min(12, (int) $request->query('bulan', now()->month)));

        $events = ResidentEvent::query()
            ->with(['resident:id,nik,nama,status_dasar', 'family:id,no_kk', 'targetFamily:id,no_kk', 'recorder:id,name'])
            ->when($eventType !== '', fn ($q) => $q->where('event_type', $eventType))
            ->when($search !== '', fn ($q) => $q->whereHas('resident', fn ($r) => $r->where('nama', 'like', "%{$search}%")->orWhere('nik', 'like', "%{$search}%")))
            ->orderByDesc('event_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        $rtOptions = Rt::query()
            ->with('rw.dusun')
            ->get()
            ->map(fn (Rt $rt) => [
                'id' => $rt->id,
                'label' => trim(($rt->rw?->dusun?->nama ?? '').' / RW '.($rt->rw?->nomor ?? '-').' / RT '.$rt->nomor),
            ])
            ->values();

        return Inertia::render('Admin/Population/Mutations', [
            'events' => $events,
            'stats' => [
                'lahir' => ResidentEvent::query()->where('event_type', 'lahir')->count(),
                'masuk' => ResidentEvent::query()->where('event_type', 'masuk')->count(),
                'mati' => ResidentEvent::query()->where('event_type', 'mati')->count(),
                'pindah' => ResidentEvent::query()->where('event_type', 'pindah')->count(),
                'pecah_kk' => ResidentEvent::query()->where('event_type', 'pecah_kk')->count(),
            ],
            'livingResidents' => Resident::query()->alive()->orderBy('nama')->get(['id', 'nik', 'nama', 'family_id', 'shdk']),
            'families' => Family::query()->where('is_active', true)->orderBy('no_kk')->get(['id', 'no_kk', 'rt_id', 'alamat']),
            'rts' => $rtOptions,
            'lookups' => PopulationLookups::allForFrontend(),
            'monthlyReport' => MonthlyPopulationReport::forMonth($year, $month),
            'filters' => [
                'event_type' => $eventType,
                'search' => $search,
                'tahun' => $year,
                'bulan' => $month,
            ],
        ]);
    }

    public function storeBirthOrArrival(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'event_type' => ['required', Rule::in(['lahir', 'masuk'])],
            'nik' => ['required', 'digits:16', 'unique:residents,nik'],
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
            'nama_ayah' => ['nullable', 'string', 'max:150'],
            'nama_ibu' => ['nullable', 'string', 'max:150'],
            'event_date' => ['required', 'date'],
            'origin_address' => ['nullable', 'string', 'max:300'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $eventMeta = [
            'event_date' => $validated['event_date'],
            'origin_address' => $validated['origin_address'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ];
        $eventType = $validated['event_type'];
        unset($validated['event_type'], $validated['event_date'], $validated['origin_address'], $validated['notes']);

        $resident = $mutation->recordBirthOrArrival($validated, $eventType, $eventMeta, $request->user()->id);

        return back()->with('success', "Peristiwa {$eventType} untuk {$resident->nama} berhasil dicatat.");
    }

    public function storeStatusMutation(Request $request, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'exists:residents,id'],
            'event_type' => ['required', Rule::in(['mati', 'pindah', 'hilang', 'pergi'])],
            'event_date' => ['required', 'date'],
            'death_cause' => ['nullable', 'string', 'max:100'],
            'destination_address' => ['nullable', 'string', 'max:300'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $resident = Resident::query()->findOrFail($validated['resident_id']);
        $mutation->recordStatusMutation($resident, $validated['event_type'], $validated, $request->user()->id);

        return back()->with('success', "Mutasi {$validated['event_type']} untuk {$resident->nama} berhasil dicatat & KK telah disinkronkan.");
    }

    public function restore(Request $request, Resident $resident, PopulationMutationService $mutation): RedirectResponse
    {
        $validated = $request->validate([
            'event_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $mutation->restoreResident($resident, $validated, $request->user()->id);

        return back()->with('success', "Status {$resident->nama} dipulihkan kembali menjadi Hidup (Aktif).");
    }
}
