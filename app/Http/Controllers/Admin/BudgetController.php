<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BudgetItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BudgetController extends Controller
{
    public function index(Request $request): Response
    {
        $years = BudgetItem::query()->distinct()->orderByDesc('year')->pluck('year')->all();
        $year = (int) ($request->query('tahun') ?: ($years[0] ?? now()->year));

        return Inertia::render('Admin/Apbdes', [
            'years' => $years,
            'year' => $year,
            'items' => BudgetItem::query()->where('year', $year)->orderBy('code')->orderBy('id')->get(),
            'summary' => BudgetItem::summaryFor($year),
            'types' => BudgetItem::TYPES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        BudgetItem::query()->create($this->validateItem($request));

        return back()->with('success', 'Pos anggaran berhasil ditambahkan.');
    }

    public function update(Request $request, BudgetItem $budgetItem): RedirectResponse
    {
        $budgetItem->update($this->validateItem($request));

        return back()->with('success', 'Pos anggaran berhasil diperbarui.');
    }

    public function destroy(BudgetItem $budgetItem): RedirectResponse
    {
        $budgetItem->delete();

        return back()->with('success', 'Pos anggaran berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateItem(Request $request): array
    {
        return $request->validate([
            'year' => ['required', 'integer', 'between:2000,2100'],
            'type' => ['required', Rule::in(array_keys(BudgetItem::TYPES))],
            'code' => ['nullable', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:200'],
            'budget' => ['required', 'integer', 'min:0', 'max:999999999999999'],
            'realization' => ['required', 'integer', 'min:0', 'max:999999999999999'],
        ], [
            'name.required' => 'Uraian pos anggaran wajib diisi.',
            'budget.integer' => 'Nilai anggaran harus berupa angka rupiah tanpa titik/koma.',
            'realization.integer' => 'Nilai realisasi harus berupa angka rupiah tanpa titik/koma.',
        ]);
    }
}
