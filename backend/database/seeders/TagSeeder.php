<?php

namespace Database\Seeders;

use App\Models\Tag;
use Illuminate\Database\Seeder;

class TagSeeder extends Seeder
{
    /**
     * Default tags for local / demo data.
     *
     * @var list<array{name: string, background_color: string, text_color: string}>
     */
    public const TAGS = [
        ['name' => 'Done', 'background_color' => '#c3ffad', 'text_color' => '#0cbb20'],
        ['name' => 'School', 'background_color' => '#faffd1', 'text_color' => '#e3d002'],
        ['name' => 'Urgent', 'background_color' => '#ffbc70', 'text_color' => '#ff0026'],
        ['name' => 'Work', 'background_color' => '#8bfbfd', 'text_color' => '#4b8ce2'],
        ['name' => 'Personal', 'background_color' => '#e9d5ff', 'text_color' => '#7c3aed'],
        ['name' => 'Finance', 'background_color' => '#d1fae5', 'text_color' => '#047857'],
        ['name' => 'Health', 'background_color' => '#fecdd3', 'text_color' => '#be123c'],
        ['name' => 'Meeting', 'background_color' => '#dbeafe', 'text_color' => '#1d4ed8'],
        ['name' => 'Draft', 'background_color' => '#f3f4f6', 'text_color' => '#6b7280'],
        ['name' => 'Archive', 'background_color' => '#e5e7eb', 'text_color' => '#374151'],
        ['name' => 'Client', 'background_color' => '#cffafe', 'text_color' => '#0e7490'],
        ['name' => 'Invoice', 'background_color' => '#fef3c7', 'text_color' => '#b45309'],
        ['name' => 'Legal', 'background_color' => '#ede9fe', 'text_color' => '#5b21b6'],
        ['name' => 'Review', 'background_color' => '#fce7f3', 'text_color' => '#be185d'],
        ['name' => 'Hobby', 'background_color' => '#ccfbf1', 'text_color' => '#0f766e'],
        ['name' => 'Travel', 'background_color' => '#ffedd5', 'text_color' => '#c2410c'],
        ['name' => 'Family', 'background_color' => '#fbcfe8', 'text_color' => '#9d174d'],
    ];

    public function run(): void
    {
        $seededNames = array_column(self::TAGS, 'name');

        Tag::query()
            ->whereNotIn('name', $seededNames)
            ->delete();

        foreach (self::TAGS as $attributes) {
            Tag::query()->updateOrCreate(
                ['name' => $attributes['name']],
                [
                    'background_color' => $attributes['background_color'],
                    'text_color' => $attributes['text_color'],
                ],
            );
        }
    }
}
