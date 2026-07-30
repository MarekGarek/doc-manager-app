<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * @var list<array{login: string, password: string}>
     */
    public const USERS = [
        ['login' => 'Test', 'password' => 'test'],
        ['login' => 'admin', 'password' => 'admin'],
    ];

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        foreach (self::USERS as $attributes) {
            User::query()->updateOrCreate(
                ['login' => $attributes['login']],
                ['password' => $attributes['password']],
            );
        }

        $this->call([
            TagSeeder::class,
            UserSeeder::class,
        ]);
    }
}
