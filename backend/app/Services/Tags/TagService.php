<?php

namespace App\Services\Tags;

use App\Models\Tag;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class TagService
{
    public function listPaginated(int $page, int $perPage, ?string $search = null): LengthAwarePaginator
    {
        $query = Tag::query()->orderBy('name');

        if ($search !== null && $search !== '') {
            $escaped = addcslashes($search, '%_\\');
            $query->where('name', 'like', '%'.$escaped.'%');
        }

        return $query->paginate(perPage: $perPage, page: $page);
    }

    /**
     * @param  array{name: string, background_color: string, text_color: string}  $data
     */
    public function create(array $data): Tag
    {
        return Tag::create($data);
    }

    /**
     * @param  array{name?: string, background_color?: string, text_color?: string}  $data
     */
    public function update(Tag $tag, array $data): Tag
    {
        $newName = $data['name'] ?? null;
        $backgroundColor = $data['background_color'] ?? null;
        $textColor = $data['text_color'] ?? null;

        if ($newName !== null && $newName !== $tag->name) {
            DB::transaction(function () use ($tag, $newName, $backgroundColor, $textColor): void {
                DB::table('document_tag')
                    ->where('tag_name', $tag->name)
                    ->update(['tag_name' => $newName]);

                $attributes = ['name' => $newName];
                if ($backgroundColor !== null) {
                    $attributes['background_color'] = $backgroundColor;
                }
                if ($textColor !== null) {
                    $attributes['text_color'] = $textColor;
                }

                DB::table('tags')->where('name', $tag->name)->update($attributes);
            });

            return Tag::query()->findOrFail($newName);
        }

        $updates = [];
        if ($backgroundColor !== null) {
            $updates['background_color'] = $backgroundColor;
        }
        if ($textColor !== null) {
            $updates['text_color'] = $textColor;
        }

        if ($updates !== []) {
            $tag->update($updates);
        }

        return $tag->fresh();
    }

    public function delete(Tag $tag): void
    {
        $tag->delete();
    }
}
