<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexDocumentsRequest extends FormRequest
{
    private const FILTERABLE_FIELDS = [
        'name',
        'original_filename',
        'size',
    ];

    private const SORTABLE_FIELDS = [
        'id',
        'name',
        'original_filename',
        'size',
        'created_at',
        'updated_at',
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
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'tag' => ['sometimes', 'nullable', 'string', 'max:100', 'exists:tags,name'],
            'tags' => ['sometimes', 'array', 'max:20'],
            'tags.*' => ['string', 'max:100', 'exists:tags,name'],
            'sort' => ['sometimes', 'string', Rule::in(self::SORTABLE_FIELDS)],
            'direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
            'filters' => ['sometimes', 'array', 'max:10'],
            'filters.*.field' => ['required', 'string', Rule::in(self::FILTERABLE_FIELDS)],
            'filters.*.operator' => ['required', 'string', Rule::in(['contains', 'eq'])],
            'filters.*.value' => ['required', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->query('tag') === '') {
            $this->merge(['tag' => null]);
        }

        $tags = $this->query('tags');
        if (is_array($tags)) {
            $this->merge([
                'tags' => array_values(array_filter(
                    $tags,
                    fn ($tag) => is_string($tag) && $tag !== '',
                )),
            ]);
        }
    }
}
