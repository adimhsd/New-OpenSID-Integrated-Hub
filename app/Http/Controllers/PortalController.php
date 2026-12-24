<?php

namespace App\Http\Controllers;

use App\Models\Agenda;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\CitizenComplaint;
use App\Models\Dusun;
use App\Models\GalleryItem;
use App\Models\PublicDocument;
use App\Models\Rt;
use App\Models\Rw;
use App\Models\VillageOfficial;
use App\Models\VillageProfile;
use App\Support\GoogleMapsHelper;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortalController extends Controller
{
    public function profile(): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $headOfficial = VillageOfficial::query()
            ->active()
            ->where('signing_role', 'kades')
            ->orderBy('urut')
            ->first(['id', 'name', 'jabatan', 'nip', 'photo_path']);

        $officeFallbackQuery = $village->alamat_kantor ?: "{$siteName}, {$village->nama_kecamatan}, {$village->nama_kabupaten}";

        return Inertia::render('Public/Profile', [
            'profile' => $village,
            'headOfficial' => $headOfficial,
            'officeMap' => [
                'embed_url' => GoogleMapsHelper::embedUrl($village->office_maps_url, $village->latitude, $village->longitude, $officeFallbackQuery, 16),
                'open_url' => GoogleMapsHelper::openUrl($village->office_maps_url, $village->latitude, $village->longitude, $officeFallbackQuery),
                'latitude' => $village->latitude,
                'longitude' => $village->longitude,
            ],
            'stats' => [
                'dusun' => Dusun::query()->count(),
                'rw' => Rw::query()->count(),
                'rt' => Rt::query()->count(),
            ],
            'dusuns' => Dusun::query()
                ->withCount(['rws', 'rts'])
                ->orderBy('urut')
                ->orderBy('nama')
                ->get(['id', 'nama', 'kepala_dusun_nama', 'urut']),
        ])->withViewData([
            'seo' => [
                'title' => "Profil {$siteName}",
                'description' => $village->visi ?: "Profil, visi misi, dan wilayah administratif {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.profile'),
                'type' => 'website',
            ],
        ]);
    }

    public function government(): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $officials = VillageOfficial::query()
            ->active()
            ->orderBy('urut')
            ->orderBy('id')
            ->get();

        return Inertia::render('Public/Government', [
            'pemerintahDesa' => $officials->where('unit', 'pemerintah_desa')->values(),
            'bpd' => $officials->where('unit', 'bpd')->values(),
            'lpm' => $officials->where('unit', 'lpm')->values(),
            'karangTaruna' => $officials->where('unit', 'karang_taruna')->values(),
            'pkk' => $officials->where('unit', 'pkk')->values(),
        ])->withViewData([
            'seo' => [
                'title' => "Pemerintahan & SOTK — {$siteName}",
                'description' => "Susunan organisasi dan tata kerja perangkat desa, BPD, LPM, Karang Taruna, dan PKK {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.government'),
                'type' => 'website',
            ],
        ]);
    }

    public function articles(Request $request): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $search = trim((string) $request->query('q', ''));
        $kategori = trim((string) $request->query('kategori', ''));

        $articles = Article::query()
            ->published()
            ->with(['category:id,name,slug', 'author:id,name'])
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            }))
            ->when($kategori !== '', fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $kategori)))
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();

        $categories = ArticleCategory::query()
            ->where('is_active', true)
            ->withCount(['articles' => fn ($q) => $q->published()])
            ->orderBy('urut')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Public/Articles/Index', [
            'articles' => $articles,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'kategori' => $kategori,
            ],
        ])->withViewData([
            'seo' => [
                'title' => "Berita & Pengumuman — {$siteName}",
                'description' => "Informasi kegiatan, pengumuman, dan kabar terbaru dari {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.articles.index'),
                'type' => 'website',
            ],
        ]);
    }

    public function showArticle(string $slug): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;

        $article = Article::query()
            ->published()
            ->with(['category:id,name,slug', 'author:id,name'])
            ->where('slug', $slug)
            ->firstOrFail();

        $article->increment('views_count');

        $related = Article::query()
            ->published()
            ->with('category:id,name,slug')
            ->where('id', '!=', $article->id)
            ->when($article->category_id, fn ($q) => $q->where('category_id', $article->category_id))
            ->orderByDesc('published_at')
            ->limit(3)
            ->get(['id', 'category_id', 'title', 'slug', 'excerpt', 'cover_path', 'published_at']);

        return Inertia::render('Public/Articles/Show', [
            'article' => $article,
            'related' => $related,
        ])->withViewData([
            'seo' => [
                'title' => "{$article->title} — {$siteName}",
                'description' => $article->excerpt ?: Str::limit(strip_tags($article->content), 160),
                'image' => $article->cover_url ?: $village->logo_url,
                'url' => route('portal.articles.show', $article->slug),
                'type' => 'article',
            ],
        ]);
    }

    public function agendas(): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;

        $upcoming = Agenda::query()
            ->published()
            ->where('start_at', '>=', now()->startOfDay())
            ->orderBy('start_at')
            ->get();

        $past = Agenda::query()
            ->published()
            ->where('start_at', '<', now()->startOfDay())
            ->orderByDesc('start_at')
            ->limit(10)
            ->get();

        return Inertia::render('Public/Agendas', [
            'upcoming' => $upcoming,
            'past' => $past,
        ])->withViewData([
            'seo' => [
                'title' => "Agenda Kegiatan — {$siteName}",
                'description' => "Jadwal kegiatan dan agenda resmi Pemerintah {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.agendas'),
                'type' => 'website',
            ],
        ]);
    }

    public function gallery(Request $request): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $album = trim((string) $request->query('album', ''));

        $albums = GalleryItem::query()
            ->published()
            ->select('album')
            ->distinct()
            ->orderBy('album')
            ->pluck('album');

        $items = GalleryItem::query()
            ->published()
            ->when($album !== '', fn ($q) => $q->where('album', $album))
            ->orderBy('urut')
            ->orderByDesc('event_date')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Public/Gallery', [
            'items' => $items,
            'albums' => $albums,
            'activeAlbum' => $album,
        ])->withViewData([
            'seo' => [
                'title' => "Galeri Foto — {$siteName}",
                'description' => "Dokumentasi foto kegiatan dan pembangunan {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.gallery'),
                'type' => 'website',
            ],
        ]);
    }

    public function documents(Request $request): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $search = trim((string) $request->query('q', ''));
        $kategori = trim((string) $request->query('kategori', ''));
        $jenis = trim((string) $request->query('jenis', ''));
        $tahun = trim((string) $request->query('tahun', ''));

        // Dokumen dikecualikan dan draft TIDAK pernah tampil ke publik
        $baseQuery = PublicDocument::query()
            ->where('is_published', true)
            ->where('ppid_category', '!=', 'dikecualikan');

        $years = (clone $baseQuery)->select('year')->distinct()->orderByDesc('year')->pluck('year');

        $documents = $baseQuery
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('title', 'like', "%{$search}%")
                    ->orWhere('nomor_dokumen', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            }))
            ->when($kategori !== '', fn ($q) => $q->where('ppid_category', $kategori))
            ->when($jenis !== '', fn ($q) => $q->where('document_type', $jenis))
            ->when($tahun !== '' && ctype_digit($tahun), fn ($q) => $q->where('year', (int) $tahun))
            ->orderByDesc('year')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        $publicCategories = collect(PublicDocument::PPID_CATEGORIES)
            ->except('dikecualikan')
            ->map(fn ($label, $value) => ['value' => $value, 'label' => $label])
            ->values();

        $types = collect(PublicDocument::DOCUMENT_TYPES)
            ->map(fn ($label, $value) => ['value' => $value, 'label' => $label])
            ->values();

        return Inertia::render('Public/Documents', [
            'documents' => $documents,
            'categories' => $publicCategories,
            'types' => $types,
            'years' => $years,
            'filters' => [
                'q' => $search,
                'kategori' => $kategori,
                'jenis' => $jenis,
                'tahun' => $tahun,
            ],
        ])->withViewData([
            'seo' => [
                'title' => "Informasi Publik & PPID — {$siteName}",
                'description' => "Dokumen peraturan desa, laporan berkala, dan keterbukaan informasi publik {$siteName}.",
                'image' => $village->logo_url,
                'url' => route('portal.documents'),
                'type' => 'website',
            ],
        ]);
    }

    public function downloadDocument(Request $request, PublicDocument $document): StreamedResponse
    {
        $isAdmin = $request->user()?->hasAnyRole(['super_admin', 'village_admin']) ?? false;

        if (! $document->isPubliclyAccessible() && ! $isAdmin) {
            abort(404);
        }

        $disk = Storage::disk('local');
        if (! $disk->exists($document->file_path)) {
            abort(404, 'Berkas dokumen tidak ditemukan.');
        }

        $document->increment('downloads_count');

        $downloadName = $document->original_name
            ?: Str::slug($document->title).'.'.($document->file_ext ?: 'pdf');

        return $disk->download($document->file_path, $downloadName);
    }

    public function complaints(Request $request): Response
    {
        $village = VillageProfile::current();
        $siteName = $village->sebutan_desa.' '.$village->nama_desa;
        $ticket = strtoupper(trim((string) $request->query('tiket', '')));

        $trackedComplaint = null;
        if ($ticket !== '') {
            $found = CitizenComplaint::query()->where('ticket_code', $ticket)->first();
            $trackedComplaint = $found?->toPublicArray();
        }

        $publicComplaints = CitizenComplaint::query()
            ->where('is_public', true)
            ->orderByDesc('created_at')
            ->paginate(8)
            ->withQueryString()
            ->through(fn (CitizenComplaint $c) => $c->toPublicArray());

        return Inertia::render('Public/Complaints', [
            'categories' => CitizenComplaint::CATEGORIES,
            'ticketQuery' => $ticket,
            'trackedComplaint' => $trackedComplaint,
            'publicComplaints' => $publicComplaints,
        ])->withViewData([
            'seo' => [
                'title' => "Pengaduan & Aspirasi Warga — {$siteName}",
                'description' => "Sampaikan laporan, saran, atau pengaduan kepada Pemerintah {$siteName} dan pantau tindak lanjutnya dengan kode tiket.",
                'image' => $village->logo_url,
                'url' => route('portal.complaints'),
                'type' => 'website',
            ],
        ]);
    }

    public function storeComplaint(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reporter_name' => ['required', 'string', 'max:120'],
            'reporter_nik' => ['nullable', 'digits:16'],
            'reporter_phone' => ['required', 'string', 'min:8', 'max:25'],
            'is_anonymous' => ['nullable', 'boolean'],
            'category' => ['required', 'string', Rule::in(CitizenComplaint::CATEGORIES)],
            'subject' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'min:15', 'max:3000'],
            'location' => ['nullable', 'string', 'max:180'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'reporter_name.required' => 'Nama pelapor wajib diisi.',
            'reporter_nik.digits' => 'NIK harus terdiri dari tepat 16 digit angka.',
            'reporter_phone.required' => 'Nomor WhatsApp / telepon aktif wajib diisi.',
            'reporter_phone.min' => 'Nomor telepon terlalu pendek.',
            'subject.required' => 'Judul pengaduan wajib diisi.',
            'message.required' => 'Isi pengaduan wajib diisi.',
            'message.min' => 'Isi pengaduan minimal 15 karakter agar jelas ditindaklanjuti.',
            'photo.image' => 'Bukti foto harus berupa gambar.',
            'photo.max' => 'Ukuran foto maksimal 2 MB.',
        ]);

        $photoPath = $request->hasFile('photo')
            ? ImageUploader::storeWebp($request->file('photo'), 'pengaduan')
            : null;

        $complaint = CitizenComplaint::query()->create([
            'ticket_code' => CitizenComplaint::generateTicketCode(),
            'reporter_name' => $validated['reporter_name'],
            'reporter_nik' => $validated['reporter_nik'] ?? null,
            'reporter_phone' => $validated['reporter_phone'],
            'is_anonymous' => (bool) ($validated['is_anonymous'] ?? false),
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'location' => $validated['location'] ?? null,
            'photo_path' => $photoPath,
            'status' => 'waiting',
            'is_public' => false,
        ]);

        return redirect()
            ->route('portal.complaints', ['tiket' => $complaint->ticket_code])
            ->with('success', "Pengaduan berhasil dikirim! Simpan kode tiket Anda: {$complaint->ticket_code}");
    }
}
