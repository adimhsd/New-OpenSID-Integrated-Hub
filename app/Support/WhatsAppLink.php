<?php

namespace App\Support;

use App\Models\Product;
use App\Models\VillageProfile;

class WhatsAppLink
{
    public static function normalizePhone(string $raw): string
    {
        $digits = preg_replace('/\D+/', '', $raw) ?? '';
        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }
        if (str_starts_with($digits, '8')) {
            return '62'.$digits;
        }

        return $digits;
    }

    public static function formatRupiah(int $amount): string
    {
        return 'Rp'.number_format($amount, 0, ',', '.');
    }

    public static function channelName(string $type, VillageProfile $village): string
    {
        $villageFull = "{$village->sebutan_desa} {$village->nama_desa}";

        return match ($type) {
            'bumdes' => "BUMDes {$villageFull}",
            'kdmp' => "Koperasi Desa Merah Putih (KDMP) {$villageFull}",
            default => "Pasar UMKM {$villageFull}",
        };
    }

    public static function productOrderUrl(Product $product, VillageProfile $village, string $productUrl): string
    {
        $unit = $product->businessUnit;
        $phone = self::normalizePhone($unit->whatsapp_number ?? '');
        $channel = self::channelName($unit->type, $village);
        $price = self::formatRupiah($product->effectivePrice());

        $message = implode("\n", [
            "Halo, saya menemukan produk Anda melalui {$channel}.",
            'Saya tertarik dengan produk:',
            "Nama Produk: {$product->name}",
            "Harga: {$price} / {$product->unit}",
            "Link Produk: {$productUrl}",
            'Apakah produk ini masih tersedia?',
            'Terima kasih.',
        ]);

        return "https://wa.me/{$phone}?text=".rawurlencode($message);
    }

    public static function directChatUrl(string $rawPhone, string $message = ''): string
    {
        $phone = self::normalizePhone($rawPhone);

        return $message !== ''
            ? "https://wa.me/{$phone}?text=".rawurlencode($message)
            : "https://wa.me/{$phone}";
    }
}
