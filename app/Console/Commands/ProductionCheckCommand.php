<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

class ProductionCheckCommand extends Command
{
    protected $signature = 'desa:check-production';

    protected $description = 'Periksa kesiapan server PHP/cPanel, ekstensi, folder writable, manifest Vite, dan database.';

    public function handle(): int
    {
        $rows = [];
        $ok = true;

        $check = function (string $label, bool $passed, string $detail) use (&$rows, &$ok): void {
            $rows[] = [$label, $passed ? 'OK' : 'GAGAL', $detail];
            if (! $passed) {
                $ok = false;
            }
        };

        $check('PHP >= 8.3', version_compare(PHP_VERSION, '8.3.0', '>='), PHP_VERSION);

        foreach (['pdo_mysql', 'gd', 'mbstring', 'intl', 'zip'] as $ext) {
            $check("Ekstensi {$ext}", extension_loaded($ext), extension_loaded($ext) ? 'Aktif' : 'Belum aktif');
        }

        $hasKey = filled(config('app.key'));
        $check('APP_KEY', $hasKey, $hasKey ? 'Terisi' : 'Kosong — jalankan php artisan key:generate');

        $debugSafe = config('app.env') !== 'production' || ! config('app.debug');
        $check('APP_DEBUG aman', $debugSafe, config('app.env').' / debug='.(config('app.debug') ? 'true' : 'false'));

        foreach ([
            'storage/' => storage_path(),
            'bootstrap/cache/' => base_path('bootstrap/cache'),
            'public/uploads/' => public_path('uploads'),
        ] as $name => $dir) {
            $writable = is_dir($dir) && is_writable($dir);
            $check("Writable {$name}", $writable, $writable ? $dir : "Tidak writable: {$dir}");
        }

        $manifest = public_path('build/manifest.json');
        $check('Vite manifest', file_exists($manifest), file_exists($manifest) ? 'Tersedia' : 'Jalankan npm run build');

        try {
            DB::connection()->getPdo();
            $check('Koneksi database', true, (string) config('database.default'));
        } catch (Throwable $e) {
            $check('Koneksi database', false, $e->getMessage());
        }

        $this->table(['Pemeriksaan', 'Status', 'Detail'], $rows);

        return $ok ? self::SUCCESS : self::FAILURE;
    }
}
