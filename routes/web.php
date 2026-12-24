<?php

use App\Http\Controllers\Admin\AgendaController;
use App\Http\Controllers\Admin\AidProgramController;
use App\Http\Controllers\Admin\BudgetController;
use App\Http\Controllers\Admin\DevelopmentProjectController;
use App\Http\Controllers\Admin\ArticleController;
use App\Http\Controllers\Admin\CommunityGroupController;
use App\Http\Controllers\Admin\ComplaintController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EconomyModerationController;
use App\Http\Controllers\Admin\FamilyController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\HouseholdController;
use App\Http\Controllers\Admin\LetterController;
use App\Http\Controllers\Admin\LetterTypeController;
use App\Http\Controllers\Admin\MutationController;
use App\Http\Controllers\Admin\OfficialController;
use App\Http\Controllers\Admin\PublicDocumentController;
use App\Http\Controllers\Admin\ResidentController;
use App\Http\Controllers\Admin\TerritoryController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\VillageProfileController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LetterVerificationController;
use App\Http\Controllers\MandiriController;
use App\Http\Controllers\MerchantWorkspaceController;
use App\Http\Controllers\PortalController;
use App\Http\Controllers\TransparencyController;
use App\Http\Controllers\UmkmRegistrationController;
use Illuminate\Support\Facades\Route;

// Portal Pemerintahan Desa (M2)
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/manifest.json', [HomeController::class, 'manifest'])->name('pwa.manifest');
Route::get('/manifest.webmanifest', [HomeController::class, 'manifest']);
Route::get('/profil', [PortalController::class, 'profile'])->name('portal.profile');
Route::get('/pemerintahan', [PortalController::class, 'government'])->name('portal.government');
Route::get('/berita', [PortalController::class, 'articles'])->name('portal.articles.index');
Route::get('/berita/{slug}', [PortalController::class, 'showArticle'])->name('portal.articles.show');
Route::get('/agenda', [PortalController::class, 'agendas'])->name('portal.agendas');
Route::get('/galeri', [PortalController::class, 'gallery'])->name('portal.gallery');
Route::get('/informasi-publik', [PortalController::class, 'documents'])->name('portal.documents');
Route::get('/informasi-publik/{document}/unduh', [PortalController::class, 'downloadDocument'])->name('portal.documents.download');
Route::get('/pengaduan', [PortalController::class, 'complaints'])->name('portal.complaints');
Route::post('/pengaduan', [PortalController::class, 'storeComplaint'])
    ->middleware('throttle:5,1')
    ->name('portal.complaints.store');

// Katalog Terpadu Ekonomi Desa (M3): Pasar UMKM, BUMDes, KDMP + WhatsApp wa.me
Route::get('/pasar-umkm', [CatalogController::class, 'channelIndex'])->defaults('type', 'umkm')->name('pasar-umkm.index');
Route::get('/pasar-umkm/toko/{slug}', [CatalogController::class, 'showStore'])->name('pasar-umkm.store');
Route::get('/pasar-umkm/produk/{slug}', [CatalogController::class, 'showProduct'])->defaults('type', 'umkm')->name('pasar-umkm.product');

Route::get('/bumdes', [CatalogController::class, 'channelIndex'])->defaults('type', 'bumdes')->name('bumdes.index');
Route::get('/bumdes/produk/{slug}', [CatalogController::class, 'showProduct'])->defaults('type', 'bumdes')->name('bumdes.product');

Route::get('/kdmp', [CatalogController::class, 'channelIndex'])->defaults('type', 'kdmp')->name('kdmp.index');
Route::get('/kdmp/produk/{slug}', [CatalogController::class, 'showProduct'])->defaults('type', 'kdmp')->name('kdmp.product');

Route::get('/pesan-wa/{slug}', [CatalogController::class, 'orderViaWhatsApp'])->name('catalog.order-wa');

// Statistik & Transparansi (M5)
Route::get('/statistik', [TransparencyController::class, 'statistics'])->name('portal.statistics');
Route::get('/apbdes', [TransparencyController::class, 'apbdes'])->name('portal.apbdes');
Route::get('/pembangunan', [TransparencyController::class, 'development'])->name('portal.development');

// Layanan Mandiri Warga (M6): login NIK + PIN, sesi terpisah dari akun pengelola
Route::prefix('layanan-mandiri')->name('layanan-mandiri.')->group(function () {
    Route::get('/', [MandiriController::class, 'index'])->name('index');
    Route::post('/masuk', [MandiriController::class, 'login'])->middleware('throttle:10,1')->name('login');
    Route::post('/keluar', [MandiriController::class, 'logout'])->name('logout');
    Route::post('/surat', [MandiriController::class, 'storeLetter'])->middleware('throttle:10,1')->name('letters.store');
    Route::get('/surat/{letter}/unduh', [MandiriController::class, 'download'])->name('letters.download');
    Route::put('/pin', [MandiriController::class, 'updatePin'])->middleware('throttle:5,1')->name('pin.update');
});

Route::get('/verifikasi-surat/{token}', [LetterVerificationController::class, 'show'])
    ->middleware('throttle:30,1')
    ->name('letters.verify');

// Autentikasi sesi & pendaftaran mandiri UMKM
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');

    Route::get('/pasar-umkm/daftar', [UmkmRegistrationController::class, 'create'])->name('pasar-umkm.register');
    Route::post('/pasar-umkm/daftar', [UmkmRegistrationController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('pasar-umkm.register.store');
});

Route::middleware(['auth', 'active'])->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
    Route::get('/akun', [AuthenticatedSessionController::class, 'editAccount'])->name('account.edit');
    Route::put('/akun', [AuthenticatedSessionController::class, 'updateAccount'])->name('account.update');

    // Dashboard Panel Admin Desa & Super Admin
    Route::prefix('admin')
        ->name('admin.')
        ->middleware('role:super_admin|village_admin')
        ->group(function () {
            Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

            Route::get('/identitas-desa', [VillageProfileController::class, 'edit'])->name('village.edit');
            Route::post('/identitas-desa', [VillageProfileController::class, 'update'])->name('village.update');

            Route::get('/wilayah', [TerritoryController::class, 'index'])->name('territories.index');
            Route::post('/wilayah/dusun', [TerritoryController::class, 'storeDusun'])->name('territories.dusun.store');
            Route::put('/wilayah/dusun/{dusun}', [TerritoryController::class, 'updateDusun'])->name('territories.dusun.update');
            Route::delete('/wilayah/dusun/{dusun}', [TerritoryController::class, 'destroyDusun'])->name('territories.dusun.destroy');

            Route::post('/wilayah/rw', [TerritoryController::class, 'storeRw'])->name('territories.rw.store');
            Route::put('/wilayah/rw/{rw}', [TerritoryController::class, 'updateRw'])->name('territories.rw.update');
            Route::delete('/wilayah/rw/{rw}', [TerritoryController::class, 'destroyRw'])->name('territories.rw.destroy');

            Route::post('/wilayah/rt', [TerritoryController::class, 'storeRt'])->name('territories.rt.store');
            Route::put('/wilayah/rt/{rt}', [TerritoryController::class, 'updateRt'])->name('territories.rt.update');
            Route::delete('/wilayah/rt/{rt}', [TerritoryController::class, 'destroyRt'])->name('territories.rt.destroy');

            // M2 CMS Publik & SOTK
            Route::get('/perangkat-desa', [OfficialController::class, 'index'])->name('officials.index');
            Route::post('/perangkat-desa', [OfficialController::class, 'store'])->name('officials.store');
            Route::post('/perangkat-desa/{official}', [OfficialController::class, 'update'])->name('officials.update');
            Route::delete('/perangkat-desa/{official}', [OfficialController::class, 'destroy'])->name('officials.destroy');

            Route::get('/berita', [ArticleController::class, 'index'])->name('articles.index');
            Route::post('/berita', [ArticleController::class, 'store'])->name('articles.store');
            Route::post('/berita/kategori', [ArticleController::class, 'storeCategory'])->name('articles.categories.store');
            Route::delete('/berita/kategori/{category}', [ArticleController::class, 'destroyCategory'])->name('articles.categories.destroy');
            Route::post('/berita/{article}', [ArticleController::class, 'update'])->name('articles.update');
            Route::delete('/berita/{article}', [ArticleController::class, 'destroy'])->name('articles.destroy');

            Route::get('/agenda', [AgendaController::class, 'index'])->name('agendas.index');
            Route::post('/agenda', [AgendaController::class, 'store'])->name('agendas.store');
            Route::put('/agenda/{agenda}', [AgendaController::class, 'update'])->name('agendas.update');
            Route::delete('/agenda/{agenda}', [AgendaController::class, 'destroy'])->name('agendas.destroy');

            Route::get('/galeri', [GalleryController::class, 'index'])->name('gallery.index');
            Route::post('/galeri', [GalleryController::class, 'store'])->name('gallery.store');
            Route::post('/galeri/{galleryItem}', [GalleryController::class, 'update'])->name('gallery.update');
            Route::delete('/galeri/{galleryItem}', [GalleryController::class, 'destroy'])->name('gallery.destroy');

            Route::get('/dokumen', [PublicDocumentController::class, 'index'])->name('documents.index');
            Route::post('/dokumen', [PublicDocumentController::class, 'store'])->name('documents.store');
            Route::post('/dokumen/{document}', [PublicDocumentController::class, 'update'])->name('documents.update');
            Route::delete('/dokumen/{document}', [PublicDocumentController::class, 'destroy'])->name('documents.destroy');

            Route::get('/pengaduan', [ComplaintController::class, 'index'])->name('complaints.index');
            Route::put('/pengaduan/{complaint}', [ComplaintController::class, 'update'])->name('complaints.update');
            Route::delete('/pengaduan/{complaint}', [ComplaintController::class, 'destroy'])->name('complaints.destroy');

            // M3 Moderasi Ekonomi Desa (UMKM, BUMDes, KDMP)
            Route::prefix('ekonomi')->name('economy.')->group(function () {
                Route::get('/usaha', [EconomyModerationController::class, 'units'])->name('units.index');
                Route::put('/usaha/{unit}/verifikasi', [EconomyModerationController::class, 'verifyUnit'])->name('units.verify');

                Route::get('/produk', [EconomyModerationController::class, 'products'])->name('products.index');
                Route::put('/produk/{product}/moderasi', [EconomyModerationController::class, 'moderateProduct'])->name('products.moderate');
                Route::put('/produk/{product}/unggulan', [EconomyModerationController::class, 'toggleFeatured'])->name('products.featured');

                Route::get('/kategori', [EconomyModerationController::class, 'categories'])->name('categories.index');
                Route::post('/kategori', [EconomyModerationController::class, 'storeCategory'])->name('categories.store');
                Route::put('/kategori/{category}', [EconomyModerationController::class, 'updateCategory'])->name('categories.update');
                Route::delete('/kategori/{category}', [EconomyModerationController::class, 'destroyCategory'])->name('categories.destroy');
            });

            // M4 Master Kependudukan SID
            Route::prefix('kependudukan')->name('population.')->group(function () {
                Route::get('/penduduk', [ResidentController::class, 'index'])->name('residents.index');
                Route::get('/penduduk/ekspor', [ResidentController::class, 'exportCsv'])->name('residents.export');
                Route::get('/penduduk/template-impor', [ResidentController::class, 'downloadTemplate'])->name('residents.template');
                Route::post('/penduduk/impor', [ResidentController::class, 'importCsv'])->name('residents.import');
                Route::post('/penduduk', [ResidentController::class, 'store'])->name('residents.store');
                Route::post('/penduduk/{resident}', [ResidentController::class, 'update'])->name('residents.update');
                Route::delete('/penduduk/{resident}', [ResidentController::class, 'destroy'])->name('residents.destroy');

                Route::get('/keluarga', [FamilyController::class, 'index'])->name('families.index');
                Route::post('/keluarga', [FamilyController::class, 'store'])->name('families.store');
                Route::put('/keluarga/{family}', [FamilyController::class, 'update'])->name('families.update');
                Route::post('/keluarga/{family}/anggota', [FamilyController::class, 'addMember'])->name('families.members.add');
                Route::delete('/keluarga/{family}/anggota/{resident}', [FamilyController::class, 'removeMember'])->name('families.members.remove');
                Route::post('/keluarga/{family}/pecah', [FamilyController::class, 'split'])->name('families.split');
                Route::delete('/keluarga/{family}', [FamilyController::class, 'destroy'])->name('families.destroy');

                Route::get('/rumah-tangga', [HouseholdController::class, 'index'])->name('households.index');
                Route::post('/rumah-tangga', [HouseholdController::class, 'store'])->name('households.store');
                Route::put('/rumah-tangga/{household}', [HouseholdController::class, 'update'])->name('households.update');
                Route::post('/rumah-tangga/{household}/anggota', [HouseholdController::class, 'addMember'])->name('households.members.add');
                Route::delete('/rumah-tangga/{household}/anggota/{resident}', [HouseholdController::class, 'removeMember'])->name('households.members.remove');
                Route::delete('/rumah-tangga/{household}', [HouseholdController::class, 'destroy'])->name('households.destroy');

                Route::get('/kelompok', [CommunityGroupController::class, 'index'])->name('groups.index');
                Route::post('/kelompok', [CommunityGroupController::class, 'store'])->name('groups.store');
                Route::put('/kelompok/{group}', [CommunityGroupController::class, 'update'])->name('groups.update');
                Route::post('/kelompok/{group}/anggota', [CommunityGroupController::class, 'addMember'])->name('groups.members.add');
                Route::delete('/kelompok/{group}/anggota/{resident}', [CommunityGroupController::class, 'removeMember'])->name('groups.members.remove');
                Route::delete('/kelompok/{group}', [CommunityGroupController::class, 'destroy'])->name('groups.destroy');

                Route::get('/mutasi', [MutationController::class, 'index'])->name('mutations.index');
                Route::post('/mutasi/penduduk-baru', [MutationController::class, 'storeBirthOrArrival'])->name('mutations.birth-arrival');
                Route::post('/mutasi/peristiwa', [MutationController::class, 'storeStatusMutation'])->name('mutations.event');
                Route::post('/mutasi/{resident}/pulihkan', [MutationController::class, 'restore'])->name('mutations.restore');
            });

            // M5 Transparansi: APBDes, Pembangunan, Bantuan Sosial
            Route::get('/apbdes', [BudgetController::class, 'index'])->name('budget.index');
            Route::post('/apbdes', [BudgetController::class, 'store'])->name('budget.store');
            Route::put('/apbdes/{budgetItem}', [BudgetController::class, 'update'])->name('budget.update');
            Route::delete('/apbdes/{budgetItem}', [BudgetController::class, 'destroy'])->name('budget.destroy');

            Route::get('/pembangunan', [DevelopmentProjectController::class, 'index'])->name('development.index');
            Route::post('/pembangunan', [DevelopmentProjectController::class, 'store'])->name('development.store');
            Route::put('/pembangunan/{project}', [DevelopmentProjectController::class, 'update'])->name('development.update');
            Route::delete('/pembangunan/{project}', [DevelopmentProjectController::class, 'destroy'])->name('development.destroy');
            Route::post('/pembangunan/{project}/foto', [DevelopmentProjectController::class, 'storePhoto'])->name('development.photos.store');
            Route::delete('/pembangunan/foto/{photo}', [DevelopmentProjectController::class, 'destroyPhoto'])->name('development.photos.destroy');

            Route::get('/bantuan', [AidProgramController::class, 'index'])->name('aid.index');
            Route::post('/bantuan', [AidProgramController::class, 'store'])->name('aid.store');
            Route::get('/bantuan/{program}', [AidProgramController::class, 'show'])->name('aid.show');
            Route::put('/bantuan/{program}', [AidProgramController::class, 'update'])->name('aid.update');
            Route::delete('/bantuan/{program}', [AidProgramController::class, 'destroy'])->name('aid.destroy');
            Route::post('/bantuan/{program}/penerima', [AidProgramController::class, 'storeRecipient'])->name('aid.recipients.store');
            Route::delete('/bantuan/{program}/penerima/{recipient}', [AidProgramController::class, 'destroyRecipient'])->name('aid.recipients.destroy');

            // M6 Layanan Surat Digital
            Route::get('/layanan-surat', [LetterController::class, 'index'])->name('letters.index');
            Route::post('/layanan-surat', [LetterController::class, 'store'])->name('letters.store');
            Route::post('/layanan-surat/pin', [LetterController::class, 'resetPin'])->name('letters.pin');
            Route::get('/layanan-surat/format', [LetterTypeController::class, 'index'])->name('letter-types.index');
            Route::post('/layanan-surat/format', [LetterTypeController::class, 'store'])->name('letter-types.store');
            Route::put('/layanan-surat/format/{letterType}', [LetterTypeController::class, 'update'])->name('letter-types.update');
            Route::delete('/layanan-surat/format/{letterType}', [LetterTypeController::class, 'destroy'])->name('letter-types.destroy');
            Route::post('/layanan-surat/{letter}/verifikasi', [LetterController::class, 'verify'])->name('letters.verify');
            Route::post('/layanan-surat/{letter}/terbitkan', [LetterController::class, 'issue'])->name('letters.issue');
            Route::post('/layanan-surat/{letter}/tolak', [LetterController::class, 'reject'])->name('letters.reject');
            Route::get('/layanan-surat/{letter}/pdf', [LetterController::class, 'pdf'])->name('letters.pdf');
            Route::get('/layanan-surat/{letter}/lampiran/{index}', [LetterController::class, 'attachment'])->whereNumber('index')->name('letters.attachment');
            Route::delete('/layanan-surat/{letter}', [LetterController::class, 'destroy'])->name('letters.destroy');

            // Khusus Super Admin
            Route::middleware('role:super_admin')->group(function () {
                Route::get('/pengguna', [UserController::class, 'index'])->name('users.index');
                Route::post('/pengguna', [UserController::class, 'store'])->name('users.store');
                Route::put('/pengguna/{user}', [UserController::class, 'update'])->name('users.update');
                Route::delete('/pengguna/{user}', [UserController::class, 'destroy'])->name('users.destroy');
            });
        });

    // Workspace terisolasi per role ekonomi (M3)
    foreach ([
        ['prefix' => 'pasar-umkm/kelola', 'type' => 'umkm', 'role' => 'umkm_owner|super_admin', 'name' => 'workspace.umkm'],
        ['prefix' => 'bumdes/kelola', 'type' => 'bumdes', 'role' => 'bumdes_manager|super_admin', 'name' => 'workspace.bumdes'],
        ['prefix' => 'kdmp/kelola', 'type' => 'kdmp', 'role' => 'kdmp_manager|super_admin', 'name' => 'workspace.kdmp'],
    ] as $ws) {
        Route::prefix($ws['prefix'])
            ->middleware("role:{$ws['role']}")
            ->group(function () use ($ws) {
                Route::get('/', [MerchantWorkspaceController::class, 'index'])->defaults('type', $ws['type'])->name($ws['name']);
                Route::post('/profil', [MerchantWorkspaceController::class, 'updateProfile'])->defaults('type', $ws['type']);
                Route::post('/produk', [MerchantWorkspaceController::class, 'storeProduct'])->defaults('type', $ws['type']);
                Route::post('/produk/{product}', [MerchantWorkspaceController::class, 'updateProduct'])->defaults('type', $ws['type']);
                Route::put('/produk/{product}/ketersediaan', [MerchantWorkspaceController::class, 'updateAvailability'])->defaults('type', $ws['type']);
                Route::delete('/produk/foto/{image}', [MerchantWorkspaceController::class, 'destroyImage'])->defaults('type', $ws['type']);
                Route::delete('/produk/{product}', [MerchantWorkspaceController::class, 'destroyProduct'])->defaults('type', $ws['type']);
            });
    }
});
