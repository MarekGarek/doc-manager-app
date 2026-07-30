<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public const TEST_PASSWORD = 'test';

    /**
     * @var list<string>
     */
    public const TEST_LOGINS = [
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
        'binder_bandit',
        'index_icon',
        'stamp_sorcerer',
    ];

    public function run(): void
    {
        foreach (self::TEST_LOGINS as $login) {
            User::query()->updateOrCreate(
                ['login' => $login],
                ['password' => self::TEST_PASSWORD],
            );
        }
    }
}
