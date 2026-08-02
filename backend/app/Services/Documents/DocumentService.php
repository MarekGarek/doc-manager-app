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
    private const SORTABLE_COLUMNS = [
        'id',
        'name',
        'original_filename',
        'size',
        'created_at',
        'updated_at',
    ];

    private const FILTERABLE_COLUMNS = [
        'name',
        'original_filename',
        'size',
    ];

    /**
     * @param  list<array{field: string, operator: string, value: string}>  $filters
     */
    public function listForUser(
        User $user,
        array $tagNames,
        int $page,
        int $perPage,
        string $sort,
        string $direction,
        array $filters,
    ): LengthAwarePaginator {
        $query = Document::query()
            ->where('user_id', $user->id)
            ->with(['tags', 'user:id,login']);

        if (count($tagNames) > 0) {
            $query->whereHas('tags', fn ($q) => $q->whereIn('tags.name', $tagNames));
        }

        foreach ($filters as $filter) {
            $field = $filter['field'];
            if (! in_array($field, self::FILTERABLE_COLUMNS, true)) {
                continue;
            }

            $value = $filter['value'];
            if ($filter['operator'] === 'eq') {
                $query->where($field, $value);
            } else {
                $escaped = addcslashes($value, '%_\\');
                $query->where($field, 'like', '%'.$escaped.'%');
            }
        }

        $sortColumn = in_array($sort, self::SORTABLE_COLUMNS, true) ? $sort : 'id';
        $sortDirection = $direction === 'desc' ? 'desc' : 'asc';
        $query->orderBy($sortColumn, $sortDirection);

        return $query->paginate(perPage: $perPage, page: $page);
    }

    public function findForUser(User $user, int $documentId): Document
    {
        $document = Document::query()
            ->where('user_id', $user->id)
            ->with(['tags', 'user:id,login'])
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
            $name = $this->resolveUniqueNameForUser($user, $data['name']);

            $document = Document::create([
                'user_id' => $user->id,
                'name' => $name,
                'storage_path' => $storagePath,
                'original_filename' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
            ]);

            $document->tags()->sync($data['tags'] ?? []);

            return $document->load(['tags', 'user:id,login']);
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

            return $document->fresh()->load(['tags', 'user:id,login']);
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

    /**
     * Builds the file name used when downloading a document: the user-set
     * display name, with the original file's extension appended.
     */
    public function downloadFilename(Document $document): string
    {
        $extension = pathinfo($document->original_filename, PATHINFO_EXTENSION);

        return $extension === ''
            ? $document->name
            : sprintf('%s.%s', $document->name, $extension);
    }

    private function storeUploadedFile(User $user, UploadedFile $file): string
    {
        $directory = sprintf('documents/%d/%s', $user->id, Str::uuid());
        $filename = $file->getClientOriginalName();

        return $file->storeAs($directory, $filename, 'local');
    }

    private function resolveUniqueNameForUser(User $user, string $requestedName): string
    {
        $baseName = trim($requestedName);
        if ($baseName === '') {
            return $requestedName;
        }

        $hasExactMatch = Document::query()
            ->where('user_id', $user->id)
            ->where('name', $baseName)
            ->exists();

        if (! $hasExactMatch) {
            return $baseName;
        }

        $escapedBase = addcslashes($baseName, '%_\\');
        $suffixPattern = $escapedBase.' (%)';

        $existingNames = Document::query()
            ->where('user_id', $user->id)
            ->where(function ($query) use ($baseName, $suffixPattern): void {
                $query->where('name', $baseName)
                    ->orWhere('name', 'like', $suffixPattern);
            })
            ->pluck('name');

        $maxSuffix = 0;
        $numberedPattern = '/^'.preg_quote($baseName, '/').' \((\d+)\)$/';

        foreach ($existingNames as $existingName) {
            if ($existingName === $baseName) {
                continue;
            }

            if (preg_match($numberedPattern, $existingName, $matches) === 1) {
                $maxSuffix = max($maxSuffix, (int) $matches[1]);
            }
        }

        return $baseName.' ('.($maxSuffix + 1).')';
    }
}
