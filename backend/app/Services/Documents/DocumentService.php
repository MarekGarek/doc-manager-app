<?php

namespace App\Services\Documents;

use App\Models\Document;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class DocumentService
{
    public function listForUser(
        User $user,
        ?string $tagName,
        int $page,
        int $perPage,
    ): LengthAwarePaginator {
        $query = Document::query()
            ->where('user_id', $user->id)
            ->with('tags')
            ->orderByDesc('created_at');

        if ($tagName !== null && $tagName !== '') {
            $query->whereHas('tags', fn ($q) => $q->where('tags.name', $tagName));
        }

        return $query->paginate(perPage: $perPage, page: $page);
    }

    public function findForUser(User $user, int $documentId): Document
    {
        $document = Document::query()
            ->where('user_id', $user->id)
            ->with('tags')
            ->find($documentId);

        if ($document === null) {
            throw new NotFoundHttpException('Document not found.');
        }

        return $document;
    }

    /**
     * @param  array{name: string, tags: list<string>}  $data
     */
    public function create(User $user, array $data, UploadedFile $file): Document
    {
        $storagePath = $this->storeUploadedFile($user, $file);

        return DB::transaction(function () use ($user, $data, $file, $storagePath): Document {
            $document = Document::create([
                'user_id' => $user->id,
                'name' => $data['name'],
                'storage_path' => $storagePath,
                'original_filename' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
            ]);

            $document->tags()->sync($data['tags'] ?? []);

            return $document->load('tags');
        });
    }

    /**
     * @param  array{name?: string, tags?: list<string>}  $data
     */
    public function update(Document $document, array $data): Document
    {
        return DB::transaction(function () use ($document, $data): Document {
            if (array_key_exists('name', $data)) {
                $document->update(['name' => $data['name']]);
            }

            if (array_key_exists('tags', $data)) {
                $document->tags()->sync($data['tags']);
            }

            return $document->fresh()->load('tags');
        });
    }

    public function delete(Document $document): void
    {
        DB::transaction(function () use ($document): void {
            Storage::disk('local')->delete($document->storage_path);
            $document->delete();
        });
    }

    public function assertOwnedByUser(Document $document, User $user): void
    {
        if ($document->user_id !== $user->id) {
            throw new NotFoundHttpException('Document not found.');
        }
    }

    private function storeUploadedFile(User $user, UploadedFile $file): string
    {
        $directory = sprintf('documents/%d/%s', $user->id, Str::uuid());
        $filename = $file->getClientOriginalName();

        return $file->storeAs($directory, $filename, 'local');
    }
}
