<?php

namespace App\Http\Controllers;

use App\Models\BusinessUnit;
use App\Models\Dusun;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\VillageProfile;
use App\Support\WhatsAppLink;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function channelIndex(Request $request): Response
    {
        $type = (string) $request->route('type');
        abort_unless(in_array($type, ['umkm', 'bumdes', 'kdmp'], true), 404);

        $village = VillageProfile::current();
        $villageFull = "{$village->sebutan_desa} {$village->nama_desa}";
        $search = trim((string) $request->query('q', ''));
        $kategori = trim((string) $request->query('kategori', ''));
        $dusunId = trim((string) $request->query('dusun_id', ''));
        $featuredOnly = $request->query('unggulan') === '1';

        $products = Product::query()
            ->publiclyVisible()
            ->whereHas('businessUnit', fn ($q) => $q->where('type', $type))
            ->with(['businessUnit:id,name,slug,type,dusun_id,whatsapp_number,verification_status,is_active', 'businessUnit.dusun:id,nama', 'category:id,name,slug', 'images'])
            ->when($search !== '', fn ($q) => $q->where(function ($sub) use ($search) {
                $sub->where('products.name', 'like', "%{$search}%")
                    ->orWhere('products.description', 'like', "%{$search}%");
            }))
            ->when($kategori !== '', fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $kategori)))
            ->when($type === 'umkm' && $dusunId !== '' && ctype_digit($dusunId), fn ($q) => $q->whereHas('businessUnit', fn ($u) => $u->where('dusun_id', (int) $dusunId)))
            ->when($featuredOnly, fn ($q) => $q->where('products.is_featured', true))
            ->orderByDesc('products.is_featured')
            ->orderByDesc('products.id')
            ->paginate(12)
            ->withQueryString();

        $categories = ProductCategory::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->publiclyVisible()->whereHas('businessUnit', fn ($u) => $u->where('type', $type))])
            ->orderBy('urut')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $officialUnit = in_array($type, ['bumdes', 'kdmp'], true)
            ? BusinessUnit::officialUnit($type)->load('dusun:id,nama')
            : null;

        $stores = $type === 'umkm'
            ? BusinessUnit::query()
                ->publiclyActive()
                ->where('type', 'umkm')
                ->with('dusun:id,nama')
                ->withCount(['products' => fn ($q) => $q->where('is_active', true)->where('approval_status', 'approved')])
                ->orderBy('name')
                ->get()
            : [];

        $meta = match ($type) {
            'bumdes' => [
                'title' => "BUMDes {$villageFull}",
                'description' => $officialUnit?->description ?: "Produk unggulan dan unit usaha resmi BUMDes {$villageFull}. Pesan langsung via WhatsApp.",
                'url' => route('bumdes.index'),
            ],
            'kdmp' => [
                'title' => "Koperasi Desa Merah Putih (KDMP) {$villageFull}",
                'description' => $officialUnit?->description ?: "Katalog produk resmi Koperasi Desa Merah Putih {$villageFull}. Pesan langsung via WhatsApp.",
                'url' => route('kdmp.index'),
            ],
            default => [
                'title' => "Pasar UMKM {$villageFull}",
                'description' => "Katalog produk unggulan masyarakat {$villageFull}. Pilih produk dan pesan langsung via WhatsApp pemilik usaha.",
                'url' => route('pasar-umkm.index'),
            ],
        };

        return Inertia::render('Public/Catalog/ChannelCatalog', [
            'channelType' => $type,
            'channelTitle' => $meta['title'],
            'channelDescription' => $meta['description'],
            'products' => $products,
            'categories' => $categories,
            'dusuns' => $type === 'umkm' ? Dusun::query()->orderBy('urut')->orderBy('nama')->get(['id', 'nama']) : [],
            'stores' => $stores,
            'officialUnit' => $officialUnit,
            'officialWaUrl' => $officialUnit ? WhatsAppLink::directChatUrl($officialUnit->whatsapp_number, "Halo, saya ingin bertanya tentang produk {$meta['title']}.") : null,
            'filters' => [
                'q' => $search,
                'kategori' => $kategori,
                'dusun_id' => $dusunId,
                'unggulan' => $featuredOnly ? '1' : '',
            ],
        ])->withViewData([
            'seo' => [
                'title' => $meta['title'],
                'description' => $meta['description'],
                'image' => $officialUnit?->logo_url ?: $village->logo_url,
                'url' => $meta['url'],
                'type' => 'website',
            ],
        ]);
    }

    public function showStore(string $slug): Response
    {
        $village = VillageProfile::current();
        $store = BusinessUnit::query()
            ->publiclyActive()
            ->where('type', 'umkm')
            ->where('slug', $slug)
            ->with('dusun:id,nama')
            ->firstOrFail();

        $products = Product::query()
            ->publiclyVisible()
            ->where('business_unit_id', $store->id)
            ->with(['businessUnit:id,name,slug,type,dusun_id', 'businessUnit.dusun:id,nama', 'category:id,name,slug', 'images'])
            ->orderByDesc('is_featured')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Public/Catalog/StoreShow', [
            'store' => $store,
            'products' => $products,
            'storeWaUrl' => WhatsAppLink::directChatUrl(
                $store->whatsapp_number,
                "Halo {$store->name}, saya menemukan toko Anda melalui Pasar UMKM {$village->sebutan_desa} {$village->nama_desa}."
            ),
        ])->withViewData([
            'seo' => [
                'title' => "{$store->name} — Pasar UMKM {$village->sebutan_desa} {$village->nama_desa}",
                'description' => $store->description ?: "Produk unggulan dari {$store->name}.",
                'image' => $store->cover_url ?: $store->logo_url ?: $village->logo_url,
                'url' => url("/pasar-umkm/toko/{$store->slug}"),
                'type' => 'website',
            ],
        ]);
    }

    public function showProduct(Request $request, string $slug): Response
    {
        $type = (string) $request->route('type');
        abort_unless(in_array($type, ['umkm', 'bumdes', 'kdmp'], true), 404);

        $village = VillageProfile::current();
        $product = Product::query()
            ->publiclyVisible()
            ->where('slug', $slug)
            ->whereHas('businessUnit', fn ($q) => $q->where('type', $type))
            ->with(['businessUnit.dusun:id,nama', 'category:id,name,slug', 'images'])
            ->firstOrFail();

        $product->increment('views_count');

        $related = Product::query()
            ->publiclyVisible()
            ->where('id', '!=', $product->id)
            ->whereHas('businessUnit', fn ($q) => $q->where('type', $type))
            ->with(['businessUnit:id,name,slug,type,dusun_id', 'businessUnit.dusun:id,nama', 'category:id,name,slug', 'images'])
            ->orderByDesc('is_featured')
            ->orderByDesc('id')
            ->limit(4)
            ->get();

        $priceText = WhatsAppLink::formatRupiah($product->effectivePrice());
        $channelLabel = WhatsAppLink::channelName($type, $village);

        return Inertia::render('Public/Catalog/ProductShow', [
            'channelType' => $type,
            'channelLabel' => $channelLabel,
            'product' => $product,
            'related' => $related,
            'waOrderPath' => "/pesan-wa/{$product->slug}",
            'availabilityLabel' => $product->availability_label,
        ])->withViewData([
            'seo' => [
                'title' => "{$product->name} — {$priceText} | {$product->businessUnit->name}",
                'description' => Str::limit(strip_tags($product->description ?: "Beli {$product->name} seharga {$priceText} di {$channelLabel}."), 160),
                'image' => $product->primary_image_url ?: $product->businessUnit->logo_url ?: $village->logo_url,
                'url' => url($product->publicUrl()),
                'type' => 'product',
            ],
        ]);
    }

    public function orderViaWhatsApp(string $slug): RedirectResponse
    {
        $product = Product::query()
            ->publiclyVisible()
            ->with('businessUnit')
            ->where('slug', $slug)
            ->firstOrFail();

        $product->increment('wa_click_count');

        $target = WhatsAppLink::productOrderUrl(
            $product,
            VillageProfile::current(),
            url($product->publicUrl()),
        );

        return redirect()->away($target);
    }
}
