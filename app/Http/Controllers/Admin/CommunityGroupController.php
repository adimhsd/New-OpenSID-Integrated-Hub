<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CommunityGroup;
use App\Models\CommunityGroupMember;
use App\Models\Resident;
use App\Support\PopulationLookups;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CommunityGroupController extends Controller
{
    public function index(): Response
    {
        $groups = CommunityGroup::query()
            ->with(['ketua:id,nik,nama', 'members:id,nik,nama'])
            ->withCount('memberRows as members_count')
            ->orderBy('nama')
            ->paginate(12);

        return Inertia::render('Admin/Population/Groups', [
            'groups' => $groups,
            'categories' => PopulationLookups::GROUP_CATEGORIES,
            'candidates' => Resident::query()->alive()->orderBy('nama')->get(['id', 'nik', 'nama']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:150'],
            'kode' => ['required', 'string', 'max:30', 'unique:community_groups,kode'],
            'kategori' => ['required', 'string', 'max:60'],
            'ketua_resident_id' => ['nullable', 'exists:residents,id'],
            'keterangan' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ]);

        CommunityGroup::query()->create($validated);

        return back()->with('success', "Kelompok {$validated['nama']} berhasil ditambahkan.");
    }

    public function update(Request $request, CommunityGroup $group): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:150'],
            'kode' => ['required', 'string', 'max:30', Rule::unique('community_groups', 'kode')->ignore($group->id)],
            'kategori' => ['required', 'string', 'max:60'],
            'ketua_resident_id' => ['nullable', 'exists:residents,id'],
            'keterangan' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ]);

        $group->update($validated);

        return back()->with('success', "Kelompok {$group->nama} berhasil diperbarui.");
    }

    public function addMember(Request $request, CommunityGroup $group): RedirectResponse
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'exists:residents,id'],
            'jabatan' => ['required', 'string', 'max:60'],
            'no_anggota' => ['nullable', 'string', 'max:40'],
        ]);

        CommunityGroupMember::query()->updateOrCreate(
            ['community_group_id' => $group->id, 'resident_id' => $validated['resident_id']],
            ['jabatan' => $validated['jabatan'], 'no_anggota' => $validated['no_anggota'] ?? null]
        );

        return back()->with('success', 'Anggota kelompok berhasil disimpan.');
    }

    public function removeMember(CommunityGroup $group, Resident $resident): RedirectResponse
    {
        CommunityGroupMember::query()
            ->where('community_group_id', $group->id)
            ->where('resident_id', $resident->id)
            ->delete();

        return back()->with('success', "{$resident->nama} dihapus dari kelompok {$group->nama}.");
    }

    public function destroy(CommunityGroup $group): RedirectResponse
    {
        $group->delete();

        return back()->with('success', 'Data kelompok berhasil dihapus.');
    }
}
