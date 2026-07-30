<?php

namespace Tests\Feature\Users;

use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;
use Laravel\Sanctum\Sanctum;

class UserEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_requires_authentication(): void
    {
        $this->getJson('/api/users')->assertUnauthorized();
    }

    public function test_index_returns_users_with_aggregates(): void
    {
        $signedInUser = User::factory()->create(['login' => 'alpha']);
        $signedInUser->createToken('auth_token');

        $signedOutUser = User::factory()->create(['login' => 'beta']);

        Document::query()->create([
            'user_id' => $signedInUser->id,
            'name' => 'Doc 1',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 100,
        ]);
        Document::query()->create([
            'user_id' => $signedInUser->id,
            'name' => 'Doc 2',
            'storage_path' => 'documents/1/b/file.txt',
            'original_filename' => 'file.txt',
            'size' => 200,
        ]);

        Sanctum::actingAs($signedInUser);

        $response = $this->getJson('/api/users?per_page=100&sort=login&direction=asc');

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'login', 'is_signed_in', 'file_count', 'file_size'],
                ],
                'current_page',
                'last_page',
                'per_page',
                'total',
            ])
            ->assertJsonPath('data.0.login', 'alpha')
            ->assertJsonPath('data.0.is_signed_in', true)
            ->assertJsonPath('data.0.file_count', 2)
            ->assertJsonPath('data.0.file_size', 300)
            ->assertJsonPath('data.1.login', 'beta')
            ->assertJsonPath('data.1.is_signed_in', false)
            ->assertJsonPath('data.1.file_count', 0)
            ->assertJsonPath('data.1.file_size', 0);
    }

    public function test_index_supports_pagination(): void
    {
        $authUser = User::factory()->create(['login' => 'auth']);

        for ($i = 1; $i <= 12; $i++) {
            User::factory()->create(['login' => sprintf('user%02d', $i)]);
        }

        Sanctum::actingAs($authUser);

        $response = $this->getJson(
            '/api/users?page=2&per_page=10&sort=login&direction=asc&filters[0][field]=login&filters[0][operator]=contains&filters[0][value]=user',
        );

        $response->assertOk()
            ->assertJsonPath('current_page', 2)
            ->assertJsonPath('per_page', 10)
            ->assertJsonPath('last_page', 2)
            ->assertJsonPath('total', 12)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.login', 'user11');
    }

    public function test_index_filters_by_login_contains(): void
    {
        User::factory()->create(['login' => 'alice']);
        User::factory()->create(['login' => 'bob']);

        $response = $this->asAuthenticatedUser()->getJson(
            '/api/users?filters[0][field]=login&filters[0][operator]=contains&filters[0][value]=ali',
        );

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.login', 'alice');
    }

    public function test_index_filters_by_signed_in_status(): void
    {
        $signedInUser = User::factory()->create(['login' => 'online']);
        $signedInUser->createToken('auth_token');
        User::factory()->create(['login' => 'offline']);

        $response = $this->asAuthenticatedUser()->getJson(
            '/api/users?filters[0][field]=is_signed_in&filters[0][operator]=eq&filters[0][value]=true',
        );

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['login' => 'online', 'is_signed_in' => true]);
    }

    public function test_index_sorts_by_file_size_desc(): void
    {
        $small = User::factory()->create(['login' => 'small']);
        $large = User::factory()->create(['login' => 'large']);

        Document::query()->create([
            'user_id' => $small->id,
            'name' => 'Small doc',
            'storage_path' => 'documents/1/s/file.txt',
            'original_filename' => 'file.txt',
            'size' => 50,
        ]);
        Document::query()->create([
            'user_id' => $large->id,
            'name' => 'Large doc',
            'storage_path' => 'documents/2/l/file.txt',
            'original_filename' => 'file.txt',
            'size' => 500,
        ]);

        $response = $this->asAuthenticatedUser()
            ->getJson('/api/users?sort=file_size&direction=desc&per_page=100');

        $response->assertOk()
            ->assertJsonPath('data.0.login', 'large')
            ->assertJsonPath('data.1.login', 'small');
    }

    private function asAuthenticatedUser(): static
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        return $this;
    }
}
