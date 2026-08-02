<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * @var list<array{login: string, password: string}>
     */
    public const CORE_USERS = [
        ['login' => 'Test', 'password' => 'test'],
        ['login' => 'User', 'password' => 'user'],
    ];

    public const EXTRA_PASSWORD = 'test';

    /**
     * @var list<string>
     */
    public const EXTRA_LOGINS = [
        'captain_paperclip',
        'doc_wizard',
        'file_ninja',
        'archive_queen',
        'pdf_pirate',
        'scan_master',
        'label_guru',
        'folder_phantom',
        'ink_stain',
        'tab_leader',
        'staple_fairy',
        'clipboard_captain',
    ];

    public function run(): void
    {
        foreach (self::CORE_USERS as $attributes) {
            User::query()->updateOrCreate(
                ['login' => $attributes['login']],
                ['password' => $attributes['password']],
            );
        }

        foreach (self::EXTRA_LOGINS as $login) {
            User::query()->updateOrCreate(
                ['login' => $login],
                ['password' => self::EXTRA_PASSWORD],
            );
        }
    }
}
