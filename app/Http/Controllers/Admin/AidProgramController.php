<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AidProgram;
use App\Models\AidRecipient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AidProgramController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Aid/Programs', [
            'programs' => AidProgram::query()->withCount('recipients')->orderByDesc('is_active')->orderBy('name')->get(),
            'targetTypes' => AidProgram::TARGET_TYPES,
            'sources' => AidProgram::SOURCES,
        ]);
    }

    public function show(AidProgram $program): Response
    {
        $recipients = $program->recipients()->latest()->get();
        $targets = $program->describeTargets($recipients->pluck('recipient_id')->all());

        return Inertia::render('Admin/Aid/Recipients', [
            'program' => $program,
            'recipients' => $recipients->map(fn (AidRecipient $r) => [
                'id' => $r->id,
                'card_number' => $r->card_number,
                'notes' => $r->notes,
                'identifier' => $targets[$r->recipient_id]['identifier'] ?? '(data sasaran terhapus)',
                'name' => $targets[$r->recipient_id]['name'] ?? '-',
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        AidProgram::query()->create($this->validateProgram($request));

        return back()->with('success', 'Program bantuan berhasil ditambahkan.');
    }

    public function update(Request $request, AidProgram $program): RedirectResponse
    {
        $validated = $this->validateProgram($request);

        // Sasaran tidak boleh diganti setelah ada penerima, karena recipient_id merujuk tabel sasaran lama
        if ($validated['target_type'] !== $program->target_type && $program->recipients()->exists()) {
            throw ValidationException::withMessages(['target_type' => 'Sasaran tidak dapat diubah karena program sudah memiliki penerima.']);
        }

        $program->update($validated);

        return back()->with('success', 'Program bantuan berhasil diperbarui.');
    }

    public function destroy(AidProgram $program): RedirectResponse
    {
        $program->delete();

        return redirect()->route('admin.aid.index')->with('success', 'Program bantuan berhasil dihapus.');
    }

    public function storeRecipient(Request $request, AidProgram $program): RedirectResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:30'],
            'card_number' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:300'],
        ], ['identifier.required' => 'Nomor identitas sasaran wajib diisi.']);

        $target = $program->findTargetByIdentifier($validated['identifier']);
        if (! $target) {
            throw ValidationException::withMessages([
                'identifier' => "Data {$program->target_label} aktif dengan nomor tersebut tidak ditemukan.",
            ]);
        }

        if ($program->recipients()->where('recipient_id', $target->getKey())->exists()) {
            throw ValidationException::withMessages(['identifier' => 'Sasaran ini sudah terdaftar sebagai penerima program.']);
        }

        $program->recipients()->create([
            'recipient_id' => $target->getKey(),
            'card_number' => $validated['card_number'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', 'Penerima bantuan berhasil ditambahkan.');
    }

    public function destroyRecipient(AidProgram $program, AidRecipient $recipient): RedirectResponse
    {
        abort_unless($recipient->aid_program_id === $program->id, 404);
        $recipient->delete();

        return back()->with('success', 'Penerima bantuan berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProgram(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'target_type' => ['required', Rule::in(array_keys(AidProgram::TARGET_TYPES))],
            'source' => ['required', Rule::in(AidProgram::SOURCES)],
            'description' => ['nullable', 'string', 'max:2000'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'is_active' => ['boolean'],
        ], ['name.required' => 'Nama program wajib diisi.']);
    }
}
