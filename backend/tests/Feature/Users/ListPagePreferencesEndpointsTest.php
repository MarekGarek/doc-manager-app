<?php

namespace Tests\Feature\Users;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;
use Laravel\Sanctum\Sanctum;

class ListPagePreferencesEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_show_returns_defaults_for_new_user(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/user/list-page-preferences');

        $response->assertOk()
            ->assertJsonPath('documents.per_page', 10)
            ->assertJsonPath('documents.filters.sort', null)
            ->assertJsonPath('documents.columns.name', true)
            ->assertJsonPath('tags.per_page', 10)
            ->assertJsonPath('users.filters.sort', null)
            ->assertJsonPath('users.filters.direction', 'asc');
    }

    public function test_show_requires_authentication(): void
    {
        $this->getJson('/api/user/list-page-preferences')->assertUnauthorized();
    }

    public function test_update_documents_preferences_persists_to_database(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/documents', [
            'per_page' => 20,
            'columns' => [
                'storage_path' => true,
            ],
            'filters' => [
                'columns' => [
                    'name' => ['search' => 'invoice'],
                    'tags' => ['tags' => ['work', 'personal']],
                ],
                'sort' => 'name',
                'direction' => 'desc',
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('documents.per_page', 20)
            ->assertJsonPath('documents.columns.storage_path', true)
            ->assertJsonPath('documents.filters.columns.name.search', 'invoice')
            ->assertJsonPath('documents.filters.columns.tags.tags', ['work', 'personal'])
            ->assertJsonPath('documents.filters.sort', 'name')
            ->assertJsonPath('documents.filters.direction', 'desc')
            ->assertJsonPath('tags.per_page', 10);

        $user->refresh();
        $this->assertSame(20, $user->list_page_preferences['documents']['per_page']);
        $this->assertSame(
            'invoice',
            $user->list_page_preferences['documents']['filters']['columns']['name']['search'],
        );
    }

    public function test_update_merges_with_existing_preferences(): void
    {
        $user = User::factory()->create([
            'list_page_preferences' => [
                'documents' => [
                    'per_page' => 50,
                    'filters' => [
                        'columns' => [
                            'name' => ['search' => 'old'],
                        ],
                    ],
                ],
            ],
        ]);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/documents', [
            'filters' => [
                'columns' => [
                    'name' => ['search' => 'old'],
                    'tags' => ['tags' => ['personal']],
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('documents.per_page', 50)
            ->assertJsonPath('documents.filters.columns.name.search', 'old')
            ->assertJsonPath('documents.filters.columns.tags.tags', ['personal']);
    }

    public function test_update_drops_legacy_filter_keys_when_clearing_column_filters(): void
    {
        $user = User::factory()->create([
            'list_page_preferences' => [
                'tags' => [
                    'filters' => [
                        'name_search' => 'scho',
                        'columns' => [
                            'name' => ['search' => 'scho'],
                        ],
                    ],
                ],
            ],
        ]);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/tags', [
            'filters' => [
                'columns' => [],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('tags.filters.columns', [])
            ->assertJsonMissingPath('tags.filters.name_search');

        $user->refresh();
        $this->assertSame([], $user->list_page_preferences['tags']['filters']['columns']);
        $this->assertArrayNotHasKey(
            'name_search',
            $user->list_page_preferences['tags']['filters'],
        );
    }

    public function test_show_ignores_legacy_filter_keys(): void
    {
        $user = User::factory()->create([
            'list_page_preferences' => [
                'tags' => [
                    'filters' => [
                        'name_search' => 'scho',
                        'columns' => [],
                    ],
                ],
            ],
        ]);
        Sanctum::actingAs($user);

        $this->getJson('/api/user/list-page-preferences')
            ->assertOk()
            ->assertJsonPath('tags.filters.columns', [])
            ->assertJsonMissingPath('tags.filters.name_search');
    }

    public function test_update_normalises_legacy_single_tag_filter_into_list(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/list-page-preferences/documents', [
            'filters' => [
                'columns' => [
                    'tags' => ['tag' => 'work'],
                ],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('documents.filters.columns.tags.tags', ['work'])
            ->assertJsonMissingPath('documents.filters.columns.tags.tag');
    }

    public function test_update_rejects_invalid_page(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/list-page-preferences/invalid', [
            'per_page' => 10,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['page']);
    }

    public function test_update_rejects_invalid_per_page(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/list-page-preferences/tags', [
            'per_page' => 15,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page']);
    }

    public function test_update_tags_preferences_persists_to_database(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/tags', [
            'per_page' => 20,
            'columns' => [
                'preview' => false,
            ],
            'filters' => [
                'columns' => [
                    'name' => ['search' => 'work'],
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('tags.per_page', 20)
            ->assertJsonPath('tags.columns.preview', false)
            ->assertJsonPath('tags.filters.columns.name.search', 'work')
            ->assertJsonPath('documents.per_page', 10);

        $user->refresh();
        $this->assertSame(20, $user->list_page_preferences['tags']['per_page']);
        $this->assertSame(
            'work',
            $user->list_page_preferences['tags']['filters']['columns']['name']['search'],
        );
    }

    public function test_update_tags_preferences_rejects_invalid_column_type(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/list-page-preferences/tags', [
            'columns' => [
                'name' => 'yes',
            ],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['columns.name']);
    }

    public function test_update_replaces_column_filters_when_provided(): void
    {
        $user = User::factory()->create([
            'list_page_preferences' => [
                'documents' => [
                    'filters' => [
                        'columns' => [
                            'name' => ['search' => 'old'],
                            'original_filename' => ['search' => 'keep-me'],
                        ],
                    ],
                ],
            ],
        ]);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/documents', [
            'filters' => [
                'columns' => [
                    'name' => ['search' => 'new'],
                ],
                'sort' => 'size',
                'direction' => 'desc',
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('documents.filters.columns.name.search', 'new')
            ->assertJsonMissingPath('documents.filters.columns.original_filename')
            ->assertJsonPath('documents.filters.sort', 'size')
            ->assertJsonPath('documents.filters.direction', 'desc');

        $user->refresh();
        $this->assertSame(
            'new',
            $user->list_page_preferences['documents']['filters']['columns']['name']['search'],
        );
        $this->assertArrayNotHasKey(
            'original_filename',
            $user->list_page_preferences['documents']['filters']['columns'],
        );
    }

    public function test_update_clears_column_filters_when_empty_columns_sent(): void
    {
        $user = User::factory()->create([
            'list_page_preferences' => [
                'documents' => [
                    'filters' => [
                        'columns' => [
                            'original_filename' => ['search' => '1'],
                        ],
                        'sort' => 'size',
                        'direction' => 'asc',
                    ],
                ],
            ],
        ]);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/user/list-page-preferences/documents', [
            'filters' => [
                'columns' => [],
                'sort' => 'size',
                'direction' => 'desc',
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('documents.filters.sort', 'size')
            ->assertJsonPath('documents.filters.direction', 'desc')
            ->assertJsonPath('documents.filters.columns', []);

        $user->refresh();
        $this->assertSame(
            [],
            $user->list_page_preferences['documents']['filters']['columns'],
        );
    }

    public function test_update_rejects_invalid_sort_for_users_page(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/list-page-preferences/users', [
            'filters' => [
                'sort' => 'id',
            ],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['filters.sort']);
    }
}
