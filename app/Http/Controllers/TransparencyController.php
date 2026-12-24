<?php

namespace App\Http\Controllers;

use App\Models\AidProgram;
use App\Models\BudgetItem;
use App\Models\DevelopmentProject;
use App\Models\VillageProfile;
use App\Support\DemographicStatistics;
use App\Support\GoogleMapsHelper;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransparencyController extends Controller
{
    public function statistics(): Response
    {
        $programs = AidProgram::query()->active()->withCount('recipients')->orderBy('name')
            ->get(['id', 'name', 'target_type', 'source', 'start_date', 'end_date']);

        return Inertia::render('Public/Statistics', [
            'categories' => DemographicStatistics::all(),
            // Hanya jumlah penerima yang dipublikasikan, identitas penerima tetap privat
            'aidPrograms' => $programs,
        ])->withViewData(['seo' => $this->seo(
            'Statistik Demografi',
            'Statistik kependudukan real-time menurut umur, pendidikan, pekerjaan, agama, dusun, dan calon pemilih, serta rekap program bantuan sosial.',
            route('portal.statistics'),
        )]);
    }

    public function apbdes(Request $request): Response
    {
        $years = BudgetItem::query()->distinct()->orderByDesc('year')->pluck('year')->all();
        $year = in_array((int) $request->query('tahun'), $years, true) ? (int) $request->query('tahun') : ($years[0] ?? (int) now()->year);

        return Inertia::render('Public/Apbdes', [
            'years' => $years,
            'year' => $year,
            'items' => BudgetItem::query()->where('year', $year)->orderBy('code')->orderBy('id')->get(),
            'summary' => BudgetItem::summaryFor($year),
            'types' => BudgetItem::TYPES,
        ])->withViewData(['seo' => $this->seo(
            "Transparansi APBDes {$year}",
            "Anggaran dan realisasi pendapatan, belanja, dan pembiayaan desa tahun {$year}.",
            route('portal.apbdes'),
        )]);
    }

    public function development(Request $request): Response
    {
        $years = DevelopmentProject::query()->published()->distinct()->orderByDesc('year')->pluck('year')->all();
        $year = in_array((int) $request->query('tahun'), $years, true) ? (int) $request->query('tahun') : null;
        $village = VillageProfile::current();

        $areaQuery = "{$village->sebutan_desa} {$village->nama_desa}, {$village->nama_kecamatan}, {$village->nama_kabupaten}";

        return Inertia::render('Public/Development', [
            'years' => $years,
            'year' => $year,
            'projects' => DevelopmentProject::query()->published()
                ->with(['dusun:id,nama', 'photos'])
                ->when($year, fn ($q) => $q->where('year', $year))
                ->orderByDesc('year')->orderBy('name')
                ->get(),
            'center' => [$village->latitude ?? -6.9175, $village->longitude ?? 108.485],
            'areaMap' => [
                'embed_url' => GoogleMapsHelper::embedUrl($village->area_maps_url, $village->latitude, $village->longitude, $areaQuery, 14),
                'open_url' => GoogleMapsHelper::openUrl($village->area_maps_url, $village->latitude, $village->longitude, $areaQuery),
            ],
        ])->withViewData(['seo' => $this->seo(
            'Pembangunan Desa',
            'Daftar kegiatan pembangunan desa beserta progres, sumber anggaran, dokumentasi, dan peta lokasi.',
            route('portal.development'),
        )]);
    }

    /**
     * @return array<string, string|null>
     */
    private function seo(string $title, string $description, string $url): array
    {
        $village = VillageProfile::current();

        return [
            'title' => "{$title} — {$village->sebutan_desa} {$village->nama_desa}",
            'description' => $description,
            'image' => $village->logo_url,
            'url' => $url,
            'type' => 'website',
        ];
    }
}
