<?php

namespace App\Http\Requests\Users;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexUsersRequest extends FormRequest
{
    private const FILTERABLE_FIELDS = [
        'login',
        'is_signed_in',
        'file_count',
        'file_size',
    ];

    private const SORTABLE_FIELDS = [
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
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'sort' => ['sometimes', 'string', Rule::in(self::SORTABLE_FIELDS)],
            'direction' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
            'filters' => ['sometimes', 'array', 'max:10'],
            'filters.*.field' => ['required', 'string', Rule::in(self::FILTERABLE_FIELDS)],
            'filters.*.operator' => ['required', 'string', Rule::in(['contains', 'eq'])],
            'filters.*.value' => ['required', 'string', 'max:255'],
        ];
    }
}
