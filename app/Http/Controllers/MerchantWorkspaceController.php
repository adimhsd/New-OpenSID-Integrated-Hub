<?php

namespace App\Http\Controllers;

use App\Models\BusinessUnit;
use App\Models\Dusun;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Support\GoogleMapsHelper;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MerchantWorkspaceController extends Controller
{
    public function index(Request $request): Response
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        $unit->load('dusun:id,nama');

        $products = Product::query()
            ->where('business_unit_id', $unit->id)
            ->with(['category:id,name', 'images'])
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Portal/ManageCatalog', [
            'channelType' => $type,
            'manageBaseUrl' => $this->manageBaseUrl($type),
            'unit' => $unit,
            'products' => $products,
            'categories' => ProductCategory::query()->where('is_active', true)->orderBy('urut')->orderBy('name')->get(['id', 'name']),
            'dusuns' => Dusun::query()->orderBy('urut')->orderBy('nama')->get(['id', 'nama']),
            'availabilityOptions' => collect(Product::AVAILABILITY_STATUSES)->map(fn ($label, $value) => ['value' => $value, 'label' => $label])->values(),
            'stats' => [
                'total_products' => $products->count(),
                'approved_products' => $products->where('approval_status', 'approved')->where('is_active', true)->count(),
                'featured_products' => $products->where('is_featured', true)->count(),
                'total_wa_clicks' => $products->sum('wa_click_count'),
            ],
        ]);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);

        $request->merge([
            'social_media_url' => BusinessUnit::normalizeSocialMediaUrl($request->input('social_media_url')),
        ]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'owner_display_name' => ['nullable', 'string', 'max:120'],
            'whatsapp_number' => ['required', 'string', 'min:8', 'max:30'],
            'social_media_url' => ['nullable', 'string', 'max:255', 'url:http,https'],
            'dusun_id' => ['nullable', 'exists:dusuns,id'],
            'address' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:2000'],
            'maps_url' => ['nullable', 'string', 'max:1500'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'name.required' => 'Nama usaha wajib diisi.',
            'whatsapp_number.required' => 'Nomor WhatsApp pemesanan wajib diisi.',
            'social_media_url.url' => 'Tautan media sosial harus berupa URL yang valid (contoh: https://instagram.com/namaakun).',
        ]);

        try {
            $normalizedMapsUrl = GoogleMapsHelper::normalizeInput($validated['maps_url'] ?? null);
        } catch (\InvalidArgumentException $e) {
            throw ValidationException::withMessages(['maps_url' => $e->getMessage()]);
        }

        $coords = GoogleMapsHelper::extractCoords($normalizedMapsUrl);
        $validated['maps_url'] = $normalizedMapsUrl;
        $validated['latitude'] = $coords['lat'] ?? null;
        $validated['longitude'] = $coords['lng'] ?? null;

        if ($request->hasFile('logo')) {
            ImageUploader::delete($unit->logo_path);
            $validated['logo_path'] = ImageUploader::storeWebp($request->file('logo'), 'usaha', 600);
        }
        if ($request->hasFile('cover')) {
            ImageUploader::delete($unit->cover_path);
            $validated['cover_path'] = ImageUploader::storeWebp($request->file('cover'), 'usaha', 1400);
        }
        unset($validated['logo'], $validated['cover']);

        if ($type === 'umkm' && $unit->verification_status === 'rejected') {
            $validated['verification_status'] = 'pending';
            $validated['rejection_reason'] = null;
        }

        $unit->update($validated);

        return back()->with('success', 'Profil usaha berhasil diperbarui.');
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        $validated = $this->validateProduct($request);

        $autoApprove = in_array($type, ['bumdes', 'kdmp'], true)
            || $request->user()->hasAnyRole(['super_admin', 'village_admin']);

        $product = Product::query()->create([
            'business_unit_id' => $unit->id,
            'category_id' => $validated['category_id'] ?? null,
            'name' => $validated['name'],
            'slug' => Product::uniqueSlug($validated['name']),
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'discount_price' => $validated['discount_price'] ?? null,
            'unit' => $validated['unit'],
            'stock_qty' => $validated['stock_qty'] ?? null,
            'availability_status' => $validated['availability_status'],
            'is_active' => $request->boolean('is_active', true),
            'approval_status' => $autoApprove ? 'approved' : 'pending',
            'approved_by' => $autoApprove ? $request->user()->id : null,
            'approved_at' => $autoApprove ? now() : null,
        ]);

        $this->storeImages($request, $product);

        $msg = $autoApprove
            ? 'Produk berhasil ditambahkan dan langsung tayang.'
            : 'Produk berhasil ditambahkan dan menunggu persetujuan Admin Desa.';

        return back()->with('success', $msg);
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        abort_unless($product->business_unit_id === $unit->id, 403);

        $validated = $this->validateProduct($request);

        $data = [
            'category_id' => $validated['category_id'] ?? null,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'price' => $validated['price'],
            'discount_price' => $validated['discount_price'] ?? null,
            'unit' => $validated['unit'],
            'stock_qty' => $validated['stock_qty'] ?? null,
            'availability_status' => $validated['availability_status'],
            'is_active' => $request->boolean('is_active', true),
        ];

        $requeued = $type === 'umkm' && ! $request->user()->hasAnyRole(['super_admin', 'village_admin']);
        if ($requeued) {
            $data['approval_status'] = 'pending';
            $data['rejection_reason'] = null;
        }

        $product->update($data);
        $this->storeImages($request, $product);

        return back()->with(
            'success',
            $requeued
                ? 'Produk berhasil diperbarui dan menunggu verifikasi ulang Admin Desa.'
                : 'Produk berhasil diperbarui.'
        );
    }

    public function updateAvailability(Request $request, Product $product): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        abort_unless($product->business_unit_id === $unit->id, 403);

        $validated = $request->validate([
            'availability_status' => ['required', Rule::in(array_keys(Product::AVAILABILITY_STATUSES))],
            'stock_qty' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $product->update([
            'availability_status' => $validated['availability_status'],
            'stock_qty' => $validated['stock_qty'] ?? $product->stock_qty,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $product->is_active,
        ]);

        return back()->with('success', 'Status ketersediaan produk diperbarui.');
    }

    public function destroyImage(Request $request, ProductImage $image): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        abort_unless($image->product && $image->product->business_unit_id === $unit->id, 403);

        ImageUploader::delete($image->image_path);
        $image->delete();

        return back()->with('success', 'Foto produk berhasil dihapus.');
    }

    public function destroyProduct(Request $request, Product $product): RedirectResponse
    {
        $type = (string) $request->route('type');
        $unit = $this->resolveUnit($request, $type);
        abort_unless($product->business_unit_id === $unit->id, 403);

        foreach ($product->images as $img) {
            ImageUploader::delete($img->image_path);
        }
        $product->delete();

        return back()->with('success', 'Produk berhasil dihapus.');
    }

    private function resolveUnit(Request $request, string $type): BusinessUnit
    {
        abort_unless(in_array($type, ['umkm', 'bumdes', 'kdmp'], true), 404);

        if (in_array($type, ['bumdes', 'kdmp'], true)) {
            return BusinessUnit::officialUnit($type);
        }

        $user = $request->user();
        $unit = BusinessUnit::query()
            ->where('type', 'umkm')
            ->where('owner_user_id', $user->id)
            ->first();

        if (! $unit) {
            $unit = BusinessUnit::query()->create([
                'owner_user_id' => $user->id,
                'type' => 'umkm',
                'name' => "Usaha {$user->name}",
                'slug' => BusinessUnit::uniqueSlug("usaha-{$user->name}"),
                'owner_display_name' => $user->name,
                'whatsapp_number' => $user->phone ?: '081200000000',
                'verification_status' => 'pending',
                'is_active' => true,
            ]);
        }

        return $unit;
    }

    private function manageBaseUrl(string $type): string
    {
        return match ($type) {
            'bumdes' => '/bumdes/kelola',
            'kdmp' => '/kdmp/kelola',
            default => '/pasar-umkm/kelola',
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProduct(Request $request): array
    {
        return $request->validate([
            'category_id' => ['nullable', 'exists:product_categories,id'],
            'name' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:3000'],
            'price' => ['required', 'integer', 'min:100'],
            'discount_price' => ['nullable', 'integer', 'min:1', 'lt:price'],
            'unit' => ['required', 'string', 'max:30'],
            'stock_qty' => ['nullable', 'integer', 'min:0'],
            'availability_status' => ['required', Rule::in(array_keys(Product::AVAILABILITY_STATUSES))],
            'is_active' => ['nullable', 'boolean'],
            'images' => ['nullable', 'array', 'max:4'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'name.required' => 'Nama produk wajib diisi.',
            'price.required' => 'Harga produk wajib diisi.',
            'price.min' => 'Harga minimal Rp100.',
            'discount_price.lt' => 'Harga promo harus lebih rendah dari harga normal.',
            'unit.required' => 'Satuan produk wajib diisi (mis. pcs, bungkus, kg).',
            'images.max' => 'Maksimal 4 foto per unggahan.',
        ]);
    }

    private function storeImages(Request $request, Product $product): void
    {
        if (! $request->hasFile('images')) {
            return;
        }

        $existingCount = $product->images()->count();
        $remaining = max(0, 4 - $existingCount);
        $files = array_slice($request->file('images'), 0, $remaining);
        $nextUrut = ((int) $product->images()->max('urut')) + 1;

        foreach ($files as $file) {
            $path = ImageUploader::storeWebp($file, 'produk', 1200);
            $product->images()->create([
                'image_path' => $path,
                'urut' => $nextUrut++,
            ]);
        }
    }
}
