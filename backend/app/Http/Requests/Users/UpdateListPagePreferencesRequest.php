<?php

namespace App\Http\Requests\Users;

use App\Services\Users\ListPagePreferencesService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateListPagePreferencesRequest extends FormRequest
{
    private const DOCUMENT_SORT_FIELDS = [
        'id',
        'name',
        'original_filename',
        'size',
        'created_at',
        'updated_at',
    ];

    private const DOCUMENT_COLUMN_KEYS = [
        'id',
        'name',
        'original_filename',
        'storage_path',
        'size',
        'user_id',
        'created_at',
        'updated_at',
        'tags',
    ];

    private const TAG_COLUMN_KEYS = [
        'name',
        'background_color',
        'text_color',
        'preview',
    ];

    private const USER_SORT_FIELDS = [
        'login',
        'is_signed_in',
        'file_count',
        'file_size',
    ];

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $page = (string) $this->route('page');

        $rules = [
            'per_page' => ['sometimes', 'integer', Rule::in(ListPagePreferencesService::perPageOptions())],
            'columns' => ['sometimes', 'array'],
            'filters' => ['sometimes', 'array'],
        ];

        return array_merge($rules, $this->rulesForPage($page));
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $page = (string) $this->route('page');

            if (! in_array($page, ListPagePreferencesService::pageIds(), true)) {
                $validator->errors()->add('page', 'The selected page is invalid.');
            }
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function rulesForPage(string $page): array
    {
        return match ($page) {
            'documents' => [
                ...$this->booleanColumnRules('columns', self::DOCUMENT_COLUMN_KEYS),
                'filters.sort' => ['sometimes', 'nullable', 'string', Rule::in(self::DOCUMENT_SORT_FIELDS)],
                'filters.direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
                'filters.columns' => ['sometimes', 'array'],
                'filters.columns.name' => ['sometimes', 'array'],
                'filters.columns.name.search' => ['sometimes', 'string', 'max:255'],
                'filters.columns.original_filename' => ['sometimes', 'array'],
                'filters.columns.original_filename.search' => ['sometimes', 'string', 'max:255'],
                'filters.columns.tags' => ['sometimes', 'array'],
                'filters.columns.tags.tag' => ['sometimes', 'nullable', 'string', 'max:100'],
                'filters.columns.tags.tags' => ['sometimes', 'array', 'max:20'],
                'filters.columns.tags.tags.*' => ['string', 'max:100'],
            ],
            'tags' => [
                ...$this->booleanColumnRules('columns', self::TAG_COLUMN_KEYS),
                'filters.columns' => ['sometimes', 'array'],
                'filters.columns.name' => ['sometimes', 'array'],
                'filters.columns.name.search' => ['sometimes', 'string', 'max:255'],
            ],
            'users' => [
                'filters.sort' => ['sometimes', 'nullable', 'string', Rule::in(self::USER_SORT_FIELDS)],
                'filters.direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
                'filters.columns' => ['sometimes', 'array'],
                'filters.columns.login' => ['sometimes', 'array'],
                'filters.columns.login.search' => ['sometimes', 'string', 'max:255'],
            ],
            default => [],
        };
    }

    /**
     * @param  array<int, string>  $keys
     * @return array<string, mixed>
     */
    private function booleanColumnRules(string $prefix, array $keys): array
    {
        $rules = [];

        foreach ($keys as $key) {
            $rules["{$prefix}.{$key}"] = ['sometimes', 'boolean'];
        }

        return $rules;
    }
}
