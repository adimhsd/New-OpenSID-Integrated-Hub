<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AgendaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Agendas', [
            'agendas' => Agenda::query()
                ->orderByDesc('start_at')
                ->paginate(12),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Agenda::query()->create($this->validateAgenda($request));

        return back()->with('success', 'Agenda kegiatan berhasil ditambahkan.');
    }

    public function update(Request $request, Agenda $agenda): RedirectResponse
    {
        $agenda->update($this->validateAgenda($request));

        return back()->with('success', 'Agenda kegiatan berhasil diperbarui.');
    }

    public function destroy(Agenda $agenda): RedirectResponse
    {
        $agenda->delete();

        return back()->with('success', 'Agenda kegiatan berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateAgenda(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:180'],
            'organizer' => ['nullable', 'string', 'max:120'],
            'start_at' => ['required', 'date'],
            'end_at' => ['nullable', 'date', 'after_or_equal:start_at'],
            'is_published' => ['boolean'],
        ], [
            'title.required' => 'Judul agenda wajib diisi.',
            'start_at.required' => 'Tanggal dan waktu mulai wajib diisi.',
            'end_at.after_or_equal' => 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
        ]);
    }
}
