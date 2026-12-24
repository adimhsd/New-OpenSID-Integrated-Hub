<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dusun;
use App\Models\Rt;
use App\Models\Rw;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TerritoryController extends Controller
{
    public function index(): Response
    {
        $dusuns = Dusun::query()
            ->with(['rws.rts'])
            ->withCount(['rws', 'rts'])
            ->orderBy('urut')
            ->orderBy('nama')
            ->get();

        return Inertia::render('Admin/Territories', [
            'dusuns' => $dusuns,
        ]);
    }

    public function storeDusun(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100', 'unique:dusuns,nama'],
            'kepala_dusun_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
            'keterangan' => ['nullable', 'string', 'max:500'],
        ], [
            'nama.required' => 'Nama dusun wajib diisi.',
            'nama.unique' => 'Nama dusun sudah terdaftar.',
        ]);

        $validated['urut'] = $validated['urut'] ?? ((Dusun::query()->max('urut') ?? 0) + 1);
        Dusun::query()->create($validated);

        return back()->with('success', 'Data dusun berhasil ditambahkan.');
    }

    public function updateDusun(Request $request, Dusun $dusun): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique('dusuns', 'nama')->ignore($dusun->id)],
            'kepala_dusun_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
            'keterangan' => ['nullable', 'string', 'max:500'],
        ], [
            'nama.required' => 'Nama dusun wajib diisi.',
            'nama.unique' => 'Nama dusun sudah digunakan.',
        ]);

        $dusun->update($validated);

        return back()->with('success', 'Data dusun berhasil diperbarui.');
    }

    public function destroyDusun(Dusun $dusun): RedirectResponse
    {
        if ($dusun->rws()->exists()) {
            return back()->with('error', "Dusun \"{$dusun->nama}\" tidak dapat dihapus karena masih memiliki data RW.");
        }

        $dusun->delete();

        return back()->with('success', 'Data dusun berhasil dihapus.');
    }

    public function storeRw(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'dusun_id' => ['required', 'exists:dusuns,id'],
            'nomor' => [
                'required', 'string', 'max:10',
                Rule::unique('rws', 'nomor')->where(fn ($q) => $q->where('dusun_id', $request->input('dusun_id'))),
            ],
            'ketua_rw_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
        ], [
            'dusun_id.required' => 'Dusun wajib dipilih.',
            'nomor.required' => 'Nomor RW wajib diisi.',
            'nomor.unique' => 'Nomor RW sudah terdaftar pada dusun ini.',
        ]);

        $validated['urut'] = $validated['urut'] ?? ((Rw::query()->where('dusun_id', $validated['dusun_id'])->max('urut') ?? 0) + 1);
        Rw::query()->create($validated);

        return back()->with('success', 'Data RW berhasil ditambahkan.');
    }

    public function updateRw(Request $request, Rw $rw): RedirectResponse
    {
        $validated = $request->validate([
            'nomor' => [
                'required', 'string', 'max:10',
                Rule::unique('rws', 'nomor')->where(fn ($q) => $q->where('dusun_id', $rw->dusun_id))->ignore($rw->id),
            ],
            'ketua_rw_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
        ], [
            'nomor.required' => 'Nomor RW wajib diisi.',
            'nomor.unique' => 'Nomor RW sudah digunakan pada dusun ini.',
        ]);

        $rw->update($validated);

        return back()->with('success', 'Data RW berhasil diperbarui.');
    }

    public function destroyRw(Rw $rw): RedirectResponse
    {
        if ($rw->rts()->exists()) {
            return back()->with('error', "RW {$rw->nomor} tidak dapat dihapus karena masih memiliki data RT.");
        }

        $rw->delete();

        return back()->with('success', 'Data RW berhasil dihapus.');
    }

    public function storeRt(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rw_id' => ['required', 'exists:rws,id'],
            'nomor' => [
                'required', 'string', 'max:10',
                Rule::unique('rts', 'nomor')->where(fn ($q) => $q->where('rw_id', $request->input('rw_id'))),
            ],
            'ketua_rt_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
        ], [
            'rw_id.required' => 'RW wajib dipilih.',
            'nomor.required' => 'Nomor RT wajib diisi.',
            'nomor.unique' => 'Nomor RT sudah terdaftar pada RW ini.',
        ]);

        $validated['urut'] = $validated['urut'] ?? ((Rt::query()->where('rw_id', $validated['rw_id'])->max('urut') ?? 0) + 1);
        Rt::query()->create($validated);

        return back()->with('success', 'Data RT berhasil ditambahkan.');
    }

    public function updateRt(Request $request, Rt $rt): RedirectResponse
    {
        $validated = $request->validate([
            'nomor' => [
                'required', 'string', 'max:10',
                Rule::unique('rts', 'nomor')->where(fn ($q) => $q->where('rw_id', $rt->rw_id))->ignore($rt->id),
            ],
            'ketua_rt_nama' => ['nullable', 'string', 'max:120'],
            'urut' => ['nullable', 'integer', 'min:1', 'max:999'],
        ], [
            'nomor.required' => 'Nomor RT wajib diisi.',
            'nomor.unique' => 'Nomor RT sudah digunakan pada RW ini.',
        ]);

        $rt->update($validated);

        return back()->with('success', 'Data RT berhasil diperbarui.');
    }

    public function destroyRt(Rt $rt): RedirectResponse
    {
        if ($rt->families()->exists() || $rt->residents()->exists()) {
            return back()->with('error', "RT {$rt->nomor} tidak dapat dihapus karena masih memiliki data Kartu Keluarga atau Penduduk.");
        }

        $rt->delete();

        return back()->with('success', 'Data RT berhasil dihapus.');
    }
}
