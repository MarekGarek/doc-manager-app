<?php

namespace Tests\Feature\Tags;

use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;

class TagEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_returns_tags_ordered_by_name(): void
    {
        Tag::query()->create([
            'name' => 'Zebra',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Alpha',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);

        $response = $this->asAuthenticatedUser()
            ->getJson('/api/tags?per_page=100');

        $response->assertOk()
            ->assertJsonStructure([
                'data' => [
                    '*' => ['name', 'background_color', 'text_color', 'created_at', 'updated_at'],
                ],
                'current_page',
                'last_page',
                'per_page',
                'total',
            ])
            ->assertJsonPath('data.0.name', 'Alpha')
            ->assertJsonPath('data.1.name', 'Zebra');
    }

    public function test_index_requires_authentication(): void
    {
        $this->getJson('/api/tags')->assertUnauthorized();
    }

    public function test_index_supports_pagination(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            Tag::query()->create([
                'name' => sprintf('Tag %02d', $i),
                'background_color' => '#000000',
                'text_color' => '#ffffff',
            ]);
        }

        $response = $this->asAuthenticatedUser()
            ->getJson('/api/tags?page=2&per_page=10');

        $response->assertOk()
            ->assertJsonPath('current_page', 2)
            ->assertJsonPath('per_page', 10)
            ->assertJsonPath('last_page', 2)
            ->assertJsonPath('total', 12)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Tag 11');
    }

    public function test_index_filters_by_name_search(): void
    {
        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Homework',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);
        Tag::query()->create([
            'name' => 'Personal',
            'background_color' => '#222222',
            'text_color' => '#dddddd',
        ]);

        $response = $this->asAuthenticatedUser()
            ->getJson('/api/tags?search=work&per_page=100');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Homework')
            ->assertJsonPath('data.1.name', 'Work');
    }

    public function test_store_creates_tag_and_returns_201(): void
    {
        $response = $this->asAuthenticatedUser()->postJson('/api/tags', [
            'name' => 'New tag',
            'background_color' => '#fde68a',
            'text_color' => '#92400e',
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'New tag')
            ->assertJsonPath('background_color', '#fde68a')
            ->assertJsonPath('text_color', '#92400e');

        $this->assertDatabaseHas('tags', [
            'name' => 'New tag',
            'background_color' => '#fde68a',
            'text_color' => '#92400e',
        ]);
    }

    public function test_store_rejects_duplicate_name(): void
    {
        Tag::query()->create([
            'name' => 'Taken',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $response = $this->asAuthenticatedUser()->postJson('/api/tags', [
            'name' => 'Taken',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_store_validates_required_fields(): void
    {
        $response = $this->asAuthenticatedUser()->postJson('/api/tags', []);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'background_color', 'text_color']);
    }

    public function test_store_requires_authentication(): void
    {
        $this->postJson('/api/tags', [
            'name' => 'Guest',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ])->assertUnauthorized();
    }

    public function test_show_returns_tag(): void
    {
        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#8bfbfd',
            'text_color' => '#4b8ce2',
        ]);

        $response = $this->asAuthenticatedUser()
            ->getJson('/api/tags/Work');

        $response->assertOk()
            ->assertJsonPath('name', 'Work')
            ->assertJsonPath('background_color', '#8bfbfd')
            ->assertJsonPath('text_color', '#4b8ce2');
    }

    public function test_show_returns_not_found_for_unknown_tag(): void
    {
        $this->asAuthenticatedUser()
            ->getJson('/api/tags/missing-tag')
            ->assertNotFound();
    }

    public function test_show_requires_authentication(): void
    {
        Tag::query()->create([
            'name' => 'Secret',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $this->getJson('/api/tags/Secret')->assertUnauthorized();
    }

    public function test_update_changes_colors(): void
    {
        Tag::query()->create([
            'name' => 'Draft',
            'background_color' => '#f3f4f6',
            'text_color' => '#6b7280',
        ]);

        $response = $this->asAuthenticatedUser()->putJson('/api/tags/Draft', [
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $response->assertOk()
            ->assertJsonPath('name', 'Draft')
            ->assertJsonPath('background_color', '#000000')
            ->assertJsonPath('text_color', '#ffffff');

        $this->assertDatabaseHas('tags', [
            'name' => 'Draft',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
    }

    public function test_update_renames_tag(): void
    {
        Tag::query()->create([
            'name' => 'Old name',
            'background_color' => '#aaaaaa',
            'text_color' => '#111111',
        ]);

        $response = $this->asAuthenticatedUser()->putJson('/api/tags/Old name', [
            'name' => 'New name',
        ]);

        $response->assertOk()
            ->assertJsonPath('name', 'New name');

        $this->assertDatabaseMissing('tags', ['name' => 'Old name']);
        $this->assertDatabaseHas('tags', ['name' => 'New name']);
    }

    public function test_update_rejects_duplicate_name(): void
    {
        Tag::query()->create([
            'name' => 'First',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Second',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);

        $this->asAuthenticatedUser()->putJson('/api/tags/Second', [
            'name' => 'First',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_update_requires_authentication(): void
    {
        Tag::query()->create([
            'name' => 'Locked',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $this->putJson('/api/tags/Locked', [
            'text_color' => '#ff0000',
        ])->assertUnauthorized();
    }

    public function test_destroy_deletes_tag(): void
    {
        Tag::query()->create([
            'name' => 'Remove me',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $response = $this->asAuthenticatedUser()
            ->deleteJson('/api/tags/Remove me');

        $response->assertOk()
            ->assertJsonPath('message', 'Tag deleted successfully.');

        $this->assertDatabaseMissing('tags', ['name' => 'Remove me']);
    }

    public function test_destroy_requires_authentication(): void
    {
        Tag::query()->create([
            'name' => 'Protected',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $this->deleteJson('/api/tags/Protected')->assertUnauthorized();
    }

    private function asAuthenticatedUser(): static
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        return $this->withHeader('Authorization', 'Bearer '.$token);
    }
}
