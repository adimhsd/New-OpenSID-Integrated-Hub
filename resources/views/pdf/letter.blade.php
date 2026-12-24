<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>{{ $letter->type->name }}</title>
    <style>
        @page { margin: 1.6cm 2cm; }
        body { font-family: 'DejaVu Serif', serif; font-size: 12pt; line-height: 1.5; color: #000; }
        .kop { width: 100%; border-bottom: 3px double #000; padding-bottom: 6px; margin-bottom: 14px; }
        .kop td { vertical-align: middle; }
        .kop .logo { width: 70px; }
        .kop .text { text-align: center; }
        .kop .l1 { font-size: 13pt; font-weight: bold; text-transform: uppercase; }
        .kop .l2 { font-size: 15pt; font-weight: bold; text-transform: uppercase; }
        .kop .l3 { font-size: 9.5pt; }
        .title { text-align: center; margin: 6px 0 14px; }
        .title h1 { font-size: 13pt; text-decoration: underline; text-transform: uppercase; margin: 0; }
        .title p { margin: 0; font-size: 11pt; }
        .body table { border-collapse: collapse; }
        .body td { vertical-align: top; padding: 1px 4px; }
        .sign { width: 100%; margin-top: 26px; }
        .sign td { vertical-align: top; }
        .sign .right { width: 55%; text-align: center; }
        .qr { width: 92px; height: 92px; }
        .verify { font-size: 8pt; color: #333; margin-top: 18px; border-top: 1px solid #999; padding-top: 4px; }
        .draft { position: fixed; top: 40%; left: 8%; font-size: 64pt; color: #ddd; transform: rotate(-30deg); z-index: -1; }
    </style>
</head>
<body>
    @if ($letter->status !== 'selesai')
        <div class="draft">PRATINJAU</div>
    @endif

    <table class="kop">
        <tr>
            <td class="logo">@if ($logo)<img src="{{ $logo }}" width="70" alt="Logo">@endif</td>
            <td class="text">
                <div class="l1">Pemerintah Kabupaten {{ $village->nama_kabupaten }}</div>
                <div class="l1">Kecamatan {{ $village->nama_kecamatan }}</div>
                <div class="l2">{{ $village->sebutan_desa }} {{ $village->nama_desa }}</div>
                <div class="l3">{{ $village->alamat_kantor }}@if ($village->kode_pos) {{ $village->kode_pos }}@endif @if ($village->email_desa) · {{ $village->email_desa }}@endif</div>
            </td>
            <td class="logo"></td>
        </tr>
    </table>

    <div class="title">
        <h1>{{ $letter->type->name }}</h1>
        <p>Nomor: {{ $letter->number ?? '…/…/…/…/'.now()->year }}</p>
    </div>

    <div class="body">{!! $body !!}</div>

    <table class="sign">
        <tr>
            <td>
                @if ($qr)
                    <img class="qr" src="{{ $qr }}" alt="QR verifikasi">
                @endif
            </td>
            <td class="right">
                {{ $village->nama_desa }}, {{ $issuedDate }}<br>
                @foreach ($letter->signer_snapshot['lines'] ?? [$village->sebutan_kepala_desa.' '.$village->nama_desa] as $line)
                    {{ $line }}<br>
                @endforeach
                <br><br><br>
                <strong><u>{{ $letter->signer_snapshot['name'] ?? '(nama penandatangan)' }}</u></strong>
                @if (! empty($letter->signer_snapshot['nip']))<br>NIP. {{ $letter->signer_snapshot['nip'] }}@endif
            </td>
        </tr>
    </table>

    @if ($verifyUrl)
        <div class="verify">Dokumen ini diterbitkan secara elektronik. Pindai QR atau kunjungi {{ $verifyUrl }} untuk memverifikasi keaslian surat.</div>
    @endif
</body>
</html>
