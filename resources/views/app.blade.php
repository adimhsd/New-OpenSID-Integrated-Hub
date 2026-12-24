<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @php
        $village = \App\Models\VillageProfile::current();
        $appName = config('app.name', 'OpenSID Integrated Hub');
        $siteName = trim($village->sebutan_desa.' '.$village->nama_desa);
        $brandTitle = "{$appName} | {$siteName}";
        $rawSeoTitle = trim((string) ($seo['title'] ?? ''));
        if ($rawSeoTitle === '' || $rawSeoTitle === $brandTitle) {
            $seoTitle = $brandTitle;
        } else {
            $cleaned = preg_replace('/\s*[—|-]\s*'.preg_quote($siteName, '/').'$/u', '', $rawSeoTitle) ?: $rawSeoTitle;
            $seoTitle = str_contains($cleaned, $brandTitle) ? $cleaned : "{$cleaned} — {$brandTitle}";
        }
        $seoDescription = $seo['description'] ?? ($village->tentang_desa ?: 'Portal resmi pemerintahan, layanan masyarakat, Pasar UMKM, BUMDes, dan Koperasi Desa Merah Putih '.$siteName);
        $seoImage = $seo['image'] ?? $village->logo_url ?? asset('icons/icon-512.png');
        $seoUrl = $seo['url'] ?? url()->current();
        $seoType = $seo['type'] ?? 'website';
    @endphp
    <title inertia>{{ $seoTitle }}</title>
    <meta name="description" content="{{ $seoDescription }}">
    <meta property="og:site_name" content="{{ $brandTitle }}">
    <meta property="og:type" content="{{ $seoType }}">
    <meta property="og:title" content="{{ $seoTitle }}">
    <meta property="og:description" content="{{ $seoDescription }}">
    <meta property="og:url" content="{{ $seoUrl }}">
    @if ($seoImage)
        <meta property="og:image" content="{{ $seoImage }}">
    @endif
    <meta name="twitter:card" content="{{ $seoImage ? 'summary_large_image' : 'summary' }}">
    <meta name="twitter:title" content="{{ $seoTitle }}">
    <meta name="twitter:description" content="{{ $seoDescription }}">

    <link rel="icon" href="{{ asset('favicon.ico') }}" sizes="any">
    <link rel="icon" type="image/png" sizes="64x64" href="{{ $village->logo_url ?: asset('favicon.png') }}">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ $village->logo_url ?: asset('apple-touch-icon.png') }}">
    <link rel="manifest" href="/manifest.json">
    <meta name="application-name" content="{{ $appName }}">
    <meta name="theme-color" content="#1E40AF">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="OpenSID Integrated Hub">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="bg-background text-foreground antialiased">
    @inertia
</body>
</html>
