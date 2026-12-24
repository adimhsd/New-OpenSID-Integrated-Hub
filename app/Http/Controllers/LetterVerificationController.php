<?php

namespace App\Http\Controllers;

use App\Models\Letter;
use App\Models\VillageProfile;
use App\Services\LetterService;
use Inertia\Inertia;
use Inertia\Response;

class LetterVerificationController extends Controller
{
    public function show(string $token): Response
    {
        $letter = Letter::query()->with(['type:id,name', 'resident:id,nik,nama'])
            ->where('verification_token', $token)->where('status', 'selesai')->first();

        $village = VillageProfile::current();

        // Data pribadi disamarkan: cukup untuk mencocokkan dengan dokumen fisik
        return Inertia::render('Public/LetterVerify', [
            'letter' => $letter ? [
                'type' => $letter->type->name,
                'number' => $letter->number,
                'issued_at' => $letter->issued_at?->toIso8601String(),
                'name' => LetterService::maskName($letter->resident->nama),
                'nik' => LetterService::maskNik($letter->resident->nik),
                'signer' => $letter->signer_snapshot['name'] ?? null,
                'signer_title' => implode(' ', $letter->signer_snapshot['lines'] ?? []),
            ] : null,
        ])->withViewData(['seo' => ['title' => "Verifikasi Surat — {$village->sebutan_desa} {$village->nama_desa}"]]);
    }
}
