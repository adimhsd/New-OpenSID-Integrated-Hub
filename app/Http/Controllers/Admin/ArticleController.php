<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Support\ImageUploader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = trim((string) $request->query('category_id', ''));

        $articles = Article::query()
            ->with(['category:id,name', 'author:id,name'])
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%"))
            ->when($categoryId !== '' && ctype_digit($categoryId), fn ($q) => $q->where('category_id', (int) $categoryId))
            ->orderByDesc('created_at')
            ->paginate(10)
            ->withQueryString();

        $categories = ArticleCategory::query()
            ->withCount('articles')
            ->orderBy('urut')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Articles', [
            'articles' => $articles,
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateArticle($request);

        $validated['slug'] = Article::uniqueSlug($validated['title']);
        $validated['author_id'] = $request->user()->id;
        $validated['excerpt'] = filled($validated['excerpt'] ?? null)
            ? $validated['excerpt']
            : Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($validated['content'])) ?? ''), 180);
        $validated['published_at'] = $request->boolean('is_published') ? now() : null;

        if ($request->hasFile('cover')) {
            $validated['cover_path'] = ImageUploader::storeWebp($request->file('cover'), 'berita');
        }
        unset($validated['cover'], $validated['remove_cover']);

        Article::query()->create($validated);

        return back()->with('success', 'Berita berhasil ditambahkan.');
    }

    public function update(Request $request, Article $article): RedirectResponse
    {
        $validated = $this->validateArticle($request);

        if ($validated['title'] !== $article->title) {
            $validated['slug'] = Article::uniqueSlug($validated['title'], $article->id);
        }

        $validated['excerpt'] = filled($validated['excerpt'] ?? null)
            ? $validated['excerpt']
            : Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($validated['content'])) ?? ''), 180);

        if ($request->boolean('is_published') && ! $article->published_at) {
            $validated['published_at'] = now();
        }

        if ($request->boolean('remove_cover')) {
            ImageUploader::delete($article->cover_path);
            $validated['cover_path'] = null;
        }

        if ($request->hasFile('cover')) {
            ImageUploader::delete($article->cover_path);
            $validated['cover_path'] = ImageUploader::storeWebp($request->file('cover'), 'berita');
        }
        unset($validated['cover'], $validated['remove_cover']);

        $article->update($validated);

        return back()->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(Article $article): RedirectResponse
    {
        ImageUploader::delete($article->cover_path);
        $article->delete();

        return back()->with('success', 'Berita berhasil dihapus.');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:80', Rule::unique('article_categories', 'name')],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
            'name.unique' => 'Kategori tersebut sudah ada.',
        ]);

        ArticleCategory::query()->create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'urut' => (ArticleCategory::query()->max('urut') ?? 0) + 1,
            'is_active' => true,
        ]);

        return back()->with('success', 'Kategori berita berhasil ditambahkan.');
    }

    public function destroyCategory(ArticleCategory $category): RedirectResponse
    {
        $category->delete();

        return back()->with('success', 'Kategori berita berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateArticle(Request $request): array
    {
        return $request->validate([
            'category_id' => ['nullable', 'exists:article_categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'excerpt' => ['nullable', 'string', 'max:400'],
            'content' => ['required', 'string', 'min:10'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'remove_cover' => ['nullable', 'boolean'],
        ], [
            'title.required' => 'Judul berita wajib diisi.',
            'content.required' => 'Isi berita wajib diisi.',
            'cover.max' => 'Ukuran gambar sampul maksimal 3 MB.',
        ]);
    }
}
