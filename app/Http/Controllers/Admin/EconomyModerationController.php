<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BusinessUnit;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EconomyModerationController extends Controller
{
    public function units(Request $request): Response
    {
        $type = trim((string) $request->query('type', ''));
        $status = trim((string) $request->query('status', ''));
        $search = trim((string) $request->query('search', ''));

        $units = BusinessUnit::query()
            ->with(['owner:id,name,username,email', 'dusun:id,nama'])
            ->withCount('products')
            ->when($type !== '', fn ($q) => $q->where('type', $type))
            ->when($status !== '', fn ($q) => $q->where('verification_status', $status))
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('owner_display_name', 'like', "%{$search}%")
                    ->orWhere('whatsapp_number', 'like', "%{$search}%");
            }))
            ->orderByRaw("CASE verification_status WHEN 'pending' THEN 0 WHEN 'rejected' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END")
            ->orderByDesc('created_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Economy/Units', [
            'units' => $units,
            'types' => collect(BusinessUnit::TYPES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'statuses' => collect(BusinessUnit::VERIFICATION_STATUSES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'filters' => [
                'type' => $type,
                'status' => $status,
                'search' => $search,
            ],
        ]);
    }

    public function verifyUnit(Request $request, BusinessUnit $unit): RedirectResponse
    {
        $validated = $request->validate([
            'verification_status' => ['required', Rule::in(array_keys(BusinessUnit::VERIFICATION_STATUSES))],
            'rejection_reason' => ['nullable', 'required_if:verification_status,rejected,suspended', 'string', 'max:400'],
        ], [
            'rejection_reason.required_if' => 'Alasan wajib diisi saat menolak atau menangguhkan usaha.',
        ]);

        if (in_array($unit->type, ['bumdes', 'kdmp'], true) && $validated['verification_status'] !== 'approved') {
            return back()->with('error', 'Unit usaha resmi desa (BUMDes / KDMP) tidak dapat ditolak atau ditangguhkan.');
        }

        $unit->update([
            'verification_status' => $validated['verification_status'],
            'rejection_reason' => in_array($validated['verification_status'], ['rejected', 'suspended'], true)
                ? $validated['rejection_reason']
                : null,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
        ]);

        return back()->with('success', "Status verifikasi \"{$unit->name}\" berhasil diperbarui.");
    }

    public function products(Request $request): Response
    {
        $type = trim((string) $request->query('type', ''));
        $status = trim((string) $request->query('status', ''));
        $featured = trim((string) $request->query('featured', ''));
        $search = trim((string) $request->query('search', ''));

        $products = Product::query()
            ->with(['businessUnit:id,name,type,slug,verification_status', 'category:id,name', 'images'])
            ->when($type !== '', fn ($q) => $q->whereHas('businessUnit', fn ($u) => $u->where('type', $type)))
            ->when($status !== '', fn ($q) => $q->where('approval_status', $status))
            ->when($featured === '1', fn ($q) => $q->where('is_featured', true))
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->orderByRaw("CASE approval_status WHEN 'pending' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END")
            ->orderByDesc('is_featured')
            ->orderByDesc('created_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Economy/Products', [
            'products' => $products,
            'types' => collect(BusinessUnit::TYPES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'statuses' => collect(Product::APPROVAL_STATUSES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'filters' => [
                'type' => $type,
                'status' => $status,
                'featured' => $featured,
                'search' => $search,
            ],
        ]);
    }

    public function moderateProduct(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'approval_status' => ['required', Rule::in(array_keys(Product::APPROVAL_STATUSES))],
            'rejection_reason' => ['nullable', 'required_if:approval_status,rejected', 'string', 'max:400'],
            'is_featured' => ['boolean'],
        ], [
            'rejection_reason.required_if' => 'Alasan revisi wajib diisi saat menolak produk.',
        ]);

        $product->update([
            'approval_status' => $validated['approval_status'],
            'rejection_reason' => $validated['approval_status'] === 'rejected' ? $validated['rejection_reason'] : null,
            'is_featured' => array_key_exists('is_featured', $validated) ? (bool) $validated['is_featured'] : $product->is_featured,
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        return back()->with('success', "Status produk \"{$product->name}\" berhasil diperbarui.");
    }

    public function toggleFeatured(Product $product): RedirectResponse
    {
        $product->update(['is_featured' => ! $product->is_featured]);

        return back()->with(
            'success',
            $product->is_featured
                ? "\"{$product->name}\" ditandai sebagai produk unggulan."
                : "\"{$product->name}\" dihapus dari produk unggulan."
        );
    }

    public function categories(): Response
    {
        return Inertia::render('Admin/Economy/Categories', [
            'categories' => ProductCategory::query()
                ->withCount('products')
                ->orderBy('urut')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:90'],
            'urut' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
        ]);

        ProductCategory::query()->create([
            'name' => $validated['name'],
            'slug' => ProductCategory::uniqueSlug($validated['name']),
            'urut' => $validated['urut'] ?? ((ProductCategory::query()->max('urut') ?? 0) + 1),
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Kategori produk berhasil ditambahkan.');
    }

    public function updateCategory(Request $request, ProductCategory $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:90'],
            'urut' => ['nullable', 'integer', 'min:1'],
            'is_active' => ['boolean'],
        ]);

        $category->update([
            'name' => $validated['name'],
            'slug' => $validated['name'] !== $category->name
                ? ProductCategory::uniqueSlug($validated['name'], $category->id)
                : $category->slug,
            'urut' => $validated['urut'] ?? $category->urut,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        return back()->with('success', 'Kategori produk berhasil diperbarui.');
    }

    public function destroyCategory(ProductCategory $category): RedirectResponse
    {
        $category->delete();

        return back()->with('success', 'Kategori produk berhasil dihapus.');
    }
}
