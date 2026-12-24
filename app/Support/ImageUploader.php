<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageUploader
{
    public const DISK = 'public_uploads';

    /**
     * Unggah gambar ke disk public_uploads, otomatis di-resize & konversi ke WebP jika GD mendukung.
     */
    public static function storeWebp(UploadedFile $file, string $folder, int $maxWidth = 1600, int $quality = 82): string
    {
        $disk = Storage::disk(self::DISK);
        $folder = trim($folder, '/');

        if (function_exists('imagecreatefromstring') && function_exists('imagewebp')) {
            $raw = @file_get_contents($file->getRealPath());
            $image = $raw !== false ? @imagecreatefromstring($raw) : false;

            if ($image !== false) {
                $width = imagesx($image);
                if ($width > $maxWidth) {
                    $scaled = @imagescale($image, $maxWidth);
                    if ($scaled !== false) {
                        imagedestroy($image);
                        $image = $scaled;
                    }
                }

                imagepalettetotruecolor($image);
                imagealphablending($image, true);
                imagesavealpha($image, true);

                ob_start();
                $encoded = imagewebp($image, null, $quality);
                $bytes = ob_get_clean();
                imagedestroy($image);

                if ($encoded && $bytes !== false && $bytes !== '') {
                    $path = $folder.'/'.Str::ulid().'.webp';
                    $disk->put($path, $bytes, 'public');

                    return $path;
                }
            }
        }

        // Fallback aman untuk file gambar yang tidak bisa di-decode GD (mis. file uji minimal)
        return $file->store($folder, self::DISK);
    }

    public static function delete(?string $path): void
    {
        if (filled($path)) {
            Storage::disk(self::DISK)->delete($path);
        }
    }
}
