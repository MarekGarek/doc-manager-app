<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Ensures a document name is safe to use as an actual downloaded file name
 * (the name is combined with the original file extension on download).
 */
class ValidFilenameRule implements ValidationRule
{
    private const FORBIDDEN_CHARACTERS_PATTERN = '/[<>:"\/\\\\|?*\x00-\x1F]/';

    /**
     * @var list<string>
     */
    private const RESERVED_NAMES = [
        'CON', 'PRN', 'AUX', 'NUL',
        'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9',
        'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9',
    ];

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value)) {
            return;
        }

        if ($value === '' || trim($value) === '') {
            $fail('The :attribute cannot be empty.');

            return;
        }

        if (preg_match(self::FORBIDDEN_CHARACTERS_PATTERN, $value) === 1) {
            $fail('The :attribute cannot contain any of the following characters: < > : " / \\ | ? *');

            return;
        }

        if (rtrim($value, " .") !== $value) {
            $fail('The :attribute cannot end with a space or a dot.');

            return;
        }

        if (in_array(strtoupper($value), self::RESERVED_NAMES, true)) {
            $fail('The :attribute is a reserved system name and cannot be used.');
        }
    }
}
