<?php

namespace App\Http\Requests\Tags;

use App\Models\Tag;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTagRequest extends FormRequest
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
        /** @var Tag $tag */
        $tag = $this->route('tag');

        return [
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::unique('tags', 'name')->ignore($tag->name, 'name'),
            ],
            'background_color' => ['sometimes', 'required', 'string', 'max:32'],
            'text_color' => ['sometimes', 'required', 'string', 'max:32'],
        ];
    }
}
