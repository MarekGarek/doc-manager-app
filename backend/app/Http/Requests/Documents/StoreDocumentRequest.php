<?php

namespace App\Http\Requests\Documents;

use App\Rules\ValidFilenameRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreDocumentRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255', new ValidFilenameRule],
            'file' => ['required', 'file'],
            'tags' => ['sometimes', 'array'],
            'tags.*' => ['string', 'max:100', 'exists:tags,name'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Please select a file to upload.',
            'file.uploaded' => 'The file could not be uploaded. Please try again.',
            'tags.*.exists' => 'One or more selected tags no longer exist. Refresh the page and try again.',
        ];
    }
}
