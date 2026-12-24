<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Model;

#[Guarded(['id'])]
class BudgetItem extends Model
{
    public const TYPES = [
        'pendapatan' => 'Pendapatan',
        'belanja' => 'Belanja',
        'pembiayaan_masuk' => 'Penerimaan Pembiayaan',
        'pembiayaan_keluar' => 'Pengeluaran Pembiayaan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'budget' => 'integer',
            'realization' => 'integer',
        ];
    }

    /**
     * Ringkasan APBDes satu tahun: total per jenis, surplus/defisit, pembiayaan netto & SILPA.
     *
     * @return array<string, mixed>
     */
    public static function summaryFor(int $year): array
    {
        $totals = [];
        foreach (array_keys(self::TYPES) as $type) {
            $totals[$type] = ['budget' => 0, 'realization' => 0];
        }

        foreach (static::query()->where('year', $year)->get(['type', 'budget', 'realization']) as $item) {
            $totals[$item->type]['budget'] += $item->budget;
            $totals[$item->type]['realization'] += $item->realization;
        }

        $calc = fn (string $key) => [
            'surplus' => $totals['pendapatan'][$key] - $totals['belanja'][$key],
            'netto' => $totals['pembiayaan_masuk'][$key] - $totals['pembiayaan_keluar'][$key],
        ];
        $budget = $calc('budget');
        $real = $calc('realization');

        return [
            'totals' => $totals,
            'surplus' => ['budget' => $budget['surplus'], 'realization' => $real['surplus']],
            'netto' => ['budget' => $budget['netto'], 'realization' => $real['netto']],
            'silpa' => [
                'budget' => $budget['surplus'] + $budget['netto'],
                'realization' => $real['surplus'] + $real['netto'],
            ],
        ];
    }
}
