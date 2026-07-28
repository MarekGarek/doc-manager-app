<?php

namespace App\Http\Requests\Documents;

use Illuminate\Foundation\Http\FormRequest;

class IndexDocumentsRequest extends FormRequest
{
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
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->query('tag') === '') {
            $this->merge(['tag' => null]);
        }
    }
}
