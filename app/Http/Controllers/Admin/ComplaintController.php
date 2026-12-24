<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CitizenComplaint;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintController extends Controller
{
    public function index(Request $request): Response
    {
        $status = trim((string) $request->query('status', ''));
        $search = trim((string) $request->query('search', ''));

        $complaints = CitizenComplaint::query()
            ->with('responder:id,name')
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('ticket_code', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('reporter_name', 'like', "%{$search}%");
            }))
            ->orderByDesc('created_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Complaints', [
            'complaints' => $complaints,
            'statuses' => collect(CitizenComplaint::STATUSES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'filters' => [
                'status' => $status,
                'search' => $search,
            ],
        ]);
    }

    public function update(Request $request, CitizenComplaint $complaint): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_keys(CitizenComplaint::STATUSES))],
            'admin_response' => ['nullable', 'string', 'max:3000'],
            'is_public' => ['boolean'],
        ]);

        $complaint->update([
            'status' => $validated['status'],
            'admin_response' => $validated['admin_response'] ?? null,
            'is_public' => (bool) ($validated['is_public'] ?? false),
            'responded_by' => $request->user()->id,
            'responded_at' => now(),
        ]);

        return back()->with('success', "Tindak lanjut pengaduan {$complaint->ticket_code} berhasil disimpan.");
    }

    public function destroy(CitizenComplaint $complaint): RedirectResponse
    {
        ImageUploader::delete($complaint->photo_path);
        $complaint->delete();

        return back()->with('success', 'Data pengaduan berhasil dihapus.');
    }
}
