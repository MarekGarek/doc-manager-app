<?php

namespace App\Services\Users;

use App\Models\User;

class ListPagePreferencesService
{
    private const PAGE_IDS = ['documents', 'tags', 'users'];

    private const PER_PAGE_OPTIONS = [5, 10, 20, 50, 100];

    /**
     * Whitelist of keys that may be stored per page. Anything else (including
     * filter shapes from older app versions such as `filters.name_search`) is
     * dropped, otherwise a stale key keeps resurrecting a cleared filter.
     */
    private const PAGE_SCHEMA = [
        'documents' => [
            'columns' => [
                'id',
                'name',
                'original_filename',
                'storage_path',
                'size',
                'user_id',
                'created_at',
                'updated_at',
                'tags',
            ],
            'filters' => ['sort', 'direction'],
            'filter_columns' => ['name', 'original_filename', 'tags'],
        ],
        'tags' => [
            'columns' => ['name', 'background_color', 'text_color', 'preview'],
            'filters' => [],
            'filter_columns' => ['name'],
        ],
        'users' => [
            'columns' => [],
            'filters' => ['sort', 'direction'],
            'filter_columns' => ['login'],
        ],
    ];

    /**
     * @return array<string, mixed>
     */
    public function get(User $user): array
    {
        $saved = $user->list_page_preferences ?? [];

        return [
            'documents' => $this->mergePagePreferences('documents', $saved['documents'] ?? null),
            'tags' => $this->mergePagePreferences('tags', $saved['tags'] ?? null),
            'users' => $this->mergePagePreferences('users', $saved['users'] ?? null),
        ];
    }

    /**
     * @param  array<string, mixed>  $preferences
     * @return array<string, mixed>
     */
    public function updatePage(User $user, string $page, array $preferences): array
    {
        $current = $user->list_page_preferences ?? [];
        $existing = $this->sanitizePagePreferences(
            $page,
            is_array($current[$page] ?? null) ? $current[$page] : [],
        );
        $incoming = $this->sanitizePagePreferences($page, $preferences);

        $merged = array_replace_recursive($existing, $incoming);

        if (array_key_exists('filters', $incoming)) {
            $merged['filters'] = array_replace(
                $existing['filters'] ?? [],
                $incoming['filters'],
            );
        }

        $current[$page] = $merged;

        $user->list_page_preferences = $current;
        $user->save();

        return $this->get($user);
    }

    /**
     * @return array<int, string>
     */
    public static function pageIds(): array
    {
        return self::PAGE_IDS;
    }

    /**
     * @return array<int, int>
     */
    public static function perPageOptions(): array
    {
        return self::PER_PAGE_OPTIONS;
    }

    /**
     * @param  array<string, mixed>|null  $saved
     * @return array<string, mixed>
     */
    private function mergePagePreferences(string $page, ?array $saved): array
    {
        $defaults = $this->defaultPagePreferences($page);

        if ($saved === null) {
            return $defaults;
        }

        return array_replace_recursive(
            $defaults,
            $this->sanitizePagePreferences($page, $saved),
        );
    }

    /**
     * @param  array<string, mixed>  $preferences
     * @return array<string, mixed>
     */
    private function sanitizePagePreferences(string $page, array $preferences): array
    {
        $schema = self::PAGE_SCHEMA[$page] ?? null;

        if ($schema === null) {
            return [];
        }

        $sanitized = [];

        if (array_key_exists('per_page', $preferences)) {
            $sanitized['per_page'] = $preferences['per_page'];
        }

        if (is_array($preferences['columns'] ?? null)) {
            $sanitized['columns'] = $this->pickKeys(
                $preferences['columns'],
                $schema['columns'],
            );
        }

        if (is_array($preferences['filters'] ?? null)) {
            $filters = $this->pickKeys($preferences['filters'], $schema['filters']);

            if (is_array($preferences['filters']['columns'] ?? null)) {
                $filters['columns'] = $this->sanitizeFilterColumns(
                    $page,
                    $preferences['filters']['columns'],
                );
            }

            $sanitized['filters'] = $filters;
        }

        return $sanitized;
    }

    /**
     * @param  array<string, mixed>  $columns
     * @return array<string, mixed>
     */
    private function sanitizeFilterColumns(string $page, array $columns): array
    {
        $sanitized = [];

        foreach (self::PAGE_SCHEMA[$page]['filter_columns'] as $columnKey) {
            $column = $columns[$columnKey] ?? null;

            if (! is_array($column)) {
                continue;
            }

            $entry = [];

            $search = $column['search'] ?? null;
            if (is_string($search) && trim($search) !== '') {
                $entry['search'] = $search;
            }

            if ($page === 'documents' && $columnKey === 'tags') {
                $tags = $this->sanitizeTagFilter($column);

                if ($tags !== []) {
                    $entry['tags'] = $tags;
                }
            }

            if ($entry !== []) {
                $sanitized[$columnKey] = $entry;
            }
        }

        return $sanitized;
    }

    /**
     * Normalises the legacy single-tag shape (`tag`) into the multi-tag `tags` list.
     *
     * @param  array<string, mixed>  $column
     * @return list<string>
     */
    private function sanitizeTagFilter(array $column): array
    {
        $tags = is_array($column['tags'] ?? null) ? $column['tags'] : [];

        if ($tags === [] && is_string($column['tag'] ?? null)) {
            $tags = [$column['tag']];
        }

        $tags = array_filter(
            $tags,
            fn ($tag) => is_string($tag) && trim($tag) !== '',
        );

        return array_values(array_unique($tags));
    }

    /**
     * @param  array<string, mixed>  $values
     * @param  array<int, string>  $keys
     * @return array<string, mixed>
     */
    private function pickKeys(array $values, array $keys): array
    {
        $picked = [];

        foreach ($keys as $key) {
            if (array_key_exists($key, $values)) {
                $picked[$key] = $values[$key];
            }
        }

        return $picked;
    }

    /**
     * @return array<string, mixed>
     */
    private function defaultPagePreferences(string $page): array
    {
        return match ($page) {
            'documents' => [
                'per_page' => 10,
                'columns' => [
                    'id' => true,
                    'name' => true,
                    'original_filename' => true,
                    'storage_path' => false,
                    'size' => true,
                    'user_id' => true,
                    'created_at' => true,
                    'updated_at' => true,
                    'tags' => true,
                ],
                'filters' => [
                    'sort' => null,
                    'direction' => 'asc',
                    'columns' => [],
                ],
            ],
            'tags' => [
                'per_page' => 10,
                'columns' => [
                    'name' => true,
                    'background_color' => true,
                    'text_color' => true,
                    'preview' => true,
                ],
                'filters' => [
                    'columns' => [],
                ],
            ],
            'users' => [
                'per_page' => 10,
                'columns' => [],
                'filters' => [
                    'sort' => null,
                    'direction' => 'asc',
                    'columns' => [],
                ],
            ],
            default => throw new \InvalidArgumentException("Unknown list page: {$page}"),
        };
    }
}
