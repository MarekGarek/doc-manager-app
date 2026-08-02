<?php

namespace App\Http\Requests\Documents;

use App\Rules\ValidFilenameRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateDocumentRequest extends FormRequest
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
            'name' => ['sometimes', 'required', 'string', 'max:255', new ValidFilenameRule],
            'tags' => ['sometimes', 'array'],
            'tags.*' => ['string', 'max:100', 'exists:tags,name'],
        ];
    }
}
