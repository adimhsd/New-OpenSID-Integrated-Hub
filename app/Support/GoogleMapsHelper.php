<?php

namespace App\Support;

use InvalidArgumentException;

class GoogleMapsHelper
{
    private const ALLOWED_HOSTS = [
        'google.com',
        'www.google.com',
        'maps.google.com',
        'maps.app.goo.gl',
        'goo.gl',
        'share.google',
    ];

    public static function normalizeInput(?string $raw): ?string
    {
        $value = trim((string) $raw);
        if ($value === '') {
            return null;
        }

        // Ekstrak atribut src bila admin menempelkan kode <iframe> "Sematkan peta" Google Maps
        if (str_contains(strtolower($value), '<iframe')) {
            if (! preg_match('/\bsrc\s*=\s*["\'](https:\/\/[^"\']+)["\']/i', $value, $matches)) {
                throw new InvalidArgumentException('Kode iframe Google Maps tidak memiliki atribut src HTTPS yang valid.');
            }
            $value = html_entity_decode($matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
        }

        // Konversi koordinat mentah "lat, lng" menjadi tautan Google Maps
        if (preg_match('/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/', $value, $matches)) {
            $lat = (float) $matches[1];
            $lng = (float) $matches[2];
            if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
                throw new InvalidArgumentException('Koordinat latitude/longitude di luar rentang valid.');
            }

            return "https://www.google.com/maps?q={$lat},{$lng}";
        }

        $parts = parse_url($value);
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = strtolower($parts['host'] ?? '');

        if ($scheme !== 'https' || $host === '' || ! self::isAllowedHost($host)) {
            throw new InvalidArgumentException(
                'Masukkan tautan Google Maps yang valid (share.google, maps.app.goo.gl, google.com/maps, kode sematkan peta, atau koordinat lat,lng).'
            );
        }

        return $value;
    }

    /**
     * @return array{lat: float, lng: float}|null
     */
    public static function extractCoords(?string $url): ?array
    {
        if (! $url) {
            return null;
        }

        $patterns = [
            '/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/',
            '/[?&](?:q|ll)=(-?\d{1,2}\.\d+)(?:%2C|,)(-?\d{1,3}\.\d+)/i',
            '/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $url, $matches)) {
                $lat = (float) $matches[1];
                $lng = (float) $matches[2];
                if ($lat >= -90 && $lat <= 90 && $lng >= -180 && $lng <= 180) {
                    return ['lat' => $lat, 'lng' => $lng];
                }
            }
        }

        return null;
    }

    public static function embedUrl(
        ?string $savedUrl,
        ?float $fallbackLat,
        ?float $fallbackLng,
        string $fallbackQuery = '',
        int $zoom = 15,
    ): ?string {
        if ($savedUrl && str_contains($savedUrl, '/maps/embed')) {
            $host = strtolower((string) (parse_url($savedUrl, PHP_URL_HOST) ?? ''));
            if ($host !== '' && self::isAllowedHost($host)) {
                return $savedUrl;
            }
        }

        $coords = self::extractCoords($savedUrl);
        if ($coords) {
            return "https://maps.google.com/maps?q={$coords['lat']},{$coords['lng']}&z={$zoom}&output=embed";
        }

        if ($fallbackLat !== null && $fallbackLng !== null) {
            return "https://maps.google.com/maps?q={$fallbackLat},{$fallbackLng}&z={$zoom}&output=embed";
        }

        $query = trim($fallbackQuery);
        if ($query !== '') {
            return 'https://maps.google.com/maps?q='.rawurlencode($query)."&z={$zoom}&output=embed";
        }

        return null;
    }

    public static function openUrl(
        ?string $savedUrl,
        ?float $fallbackLat,
        ?float $fallbackLng,
        string $fallbackQuery = '',
    ): ?string {
        if ($savedUrl && ! str_contains($savedUrl, '/maps/embed')) {
            return $savedUrl;
        }

        if ($fallbackLat !== null && $fallbackLng !== null) {
            return "https://www.google.com/maps?q={$fallbackLat},{$fallbackLng}";
        }

        $query = trim($fallbackQuery);
        if ($query !== '') {
            return 'https://www.google.com/maps/search/?api=1&query='.rawurlencode($query);
        }

        return null;
    }

    private static function isAllowedHost(string $host): bool
    {
        if (in_array($host, self::ALLOWED_HOSTS, true)) {
            return true;
        }

        return $host === 'google.co.id' || str_ends_with($host, '.google.co.id');
    }
}
