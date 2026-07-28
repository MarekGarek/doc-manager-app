<?php

namespace App\Services\Tags;

use App\Models\Tag;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TagService
{
    /**
     * @return Collection<int, Tag>
     */
    public function list(): Collection
    {
        return Tag::query()->orderBy('name')->get();
    }

    /**
     * @param  array{name: string, color: string}  $data
     */
    public function create(array $data): Tag
    {
        return Tag::create($data);
    }

    /**
     * @param  array{name?: string, color?: string}  $data
     */
    public function update(Tag $tag, array $data): Tag
    {
        $newName = $data['name'] ?? null;
        $color = $data['color'] ?? null;

        if ($newName !== null && $newName !== $tag->name) {
            DB::transaction(function () use ($tag, $newName, $color): void {
                DB::table('document_tag')
                    ->where('tag_name', $tag->name)
                    ->update(['tag_name' => $newName]);

                $attributes = ['name' => $newName];
                if ($color !== null) {
                    $attributes['color'] = $color;
                }

                DB::table('tags')->where('name', $tag->name)->update($attributes);
            });

            return Tag::query()->findOrFail($newName);
        }

        if ($color !== null) {
            $tag->update(['color' => $color]);
        }

        return $tag->fresh();
    }

    public function delete(Tag $tag): void
    {
        $tag->delete();
    }
}
