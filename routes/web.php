<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\TerritoryController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\VillageProfileController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [HomeController::class, 'index'])->name('home');

// Preview kanal publik agar seluruh tautan navigasi M1 aktif (implementasi penuh di M3 & M6)
Route::get('/pasar-umkm', fn () => Inertia::render('Public/ChannelPlaceholder', [
    'channel' => 'Pasar UMKM',
    'description' => 'Sarana promosi dan katalog produk unggulan warga Desa Babakanmulya dengan pemesanan langsung melalui WhatsApp pemilik usaha.',
    'milestone' => 'Milestone 3 (M3)',
    'manageUrl' => '/pasar-umkm/kelola',
    'manageLabel' => 'Kelola UMKM',
]))->name('pasar-umkm.index');

Route::get('/bumdes', fn () => Inertia::render('Public/ChannelPlaceholder', [
    'channel' => 'BUMDes',
    'description' => 'Katalog resmi unit usaha dan produk unggulan Badan Usaha Milik Desa Babakanmulya dengan pemesanan langsung melalui WhatsApp pengelola.',
    'milestone' => 'Milestone 3 (M3)',
    'manageUrl' => '/bumdes/kelola',
    'manageLabel' => 'Kelola BUMDes',
]))->name('bumdes.index');

Route::get('/kdmp', fn () => Inertia::render('Public/ChannelPlaceholder', [
    'channel' => 'Koperasi Desa Merah Putih (KDMP)',
    'description' => 'Etalase resmi katalog produk Koperasi Desa Merah Putih Desa Babakanmulya dengan pemesanan langsung melalui WhatsApp pengelola.',
    'milestone' => 'Milestone 3 (M3)',
    'manageUrl' => '/kdmp/kelola',
    'manageLabel' => 'Kelola KDMP',
]))->name('kdmp.index');

Route::get('/layanan-mandiri', fn () => Inertia::render('Public/ChannelPlaceholder', [
    'channel' => 'Layanan Mandiri Warga',
    'description' => 'Portal pengajuan surat keterangan online dan informasi kependudukan bagi warga Desa Babakanmulya menggunakan NIK dan PIN.',
    'milestone' => 'Milestone 6 (M6)',
    'manageUrl' => null,
    'manageLabel' => null,
]))->name('layanan-mandiri.index');

// Autentikasi sesi
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])->name('login.store');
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

            // Khusus Super Admin
            Route::middleware('role:super_admin')->group(function () {
                Route::get('/pengguna', [UserController::class, 'index'])->name('users.index');
                Route::post('/pengguna', [UserController::class, 'store'])->name('users.store');
                Route::put('/pengguna/{user}', [UserController::class, 'update'])->name('users.update');
                Route::delete('/pengguna/{user}', [UserController::class, 'destroy'])->name('users.destroy');
            });
        });

    // Workspace terisolasi per role ekonomi (siap diisi penuh pada M3)
    Route::get('/pasar-umkm/kelola', fn () => Inertia::render('Portal/WorkspacePlaceholder', [
        'title' => 'Kelola Pasar UMKM',
        'subtitle' => 'Ruang kerja pemilik usaha untuk mengelola profil UMKM, katalog produk, foto, stok, dan nomor WhatsApp pemesanan.',
        'publicUrl' => '/pasar-umkm',
        'milestone' => 'Milestone 3 (M3)',
    ]))->middleware('role:umkm_owner|super_admin')->name('workspace.umkm');

    Route::get('/bumdes/kelola', fn () => Inertia::render('Portal/WorkspacePlaceholder', [
        'title' => 'Kelola BUMDes',
        'subtitle' => 'Ruang kerja pengelola BUMDes untuk menampilkan produk unggulan dan nomor WhatsApp resmi BUMDes.',
        'publicUrl' => '/bumdes',
        'milestone' => 'Milestone 3 (M3)',
    ]))->middleware('role:bumdes_manager|super_admin')->name('workspace.bumdes');

    Route::get('/kdmp/kelola', fn () => Inertia::render('Portal/WorkspacePlaceholder', [
        'title' => 'Kelola KDMP (Koperasi Desa Merah Putih)',
        'subtitle' => 'Ruang kerja pengelola KDMP untuk memperbarui katalog produk koperasi dan nomor WhatsApp pemesanan.',
        'publicUrl' => '/kdmp',
        'milestone' => 'Milestone 3 (M3)',
    ]))->middleware('role:kdmp_manager|super_admin')->name('workspace.kdmp');
});
