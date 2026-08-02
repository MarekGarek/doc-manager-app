<?php

namespace Tests\Feature\Documents;

use App\Models\Document;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;

class DocumentEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_requires_authentication(): void
    {
        $this->getJson('/api/documents')->assertUnauthorized();
    }

    public function test_index_only_returns_current_user_documents(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Mine',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 5,
        ]);
        Document::query()->create([
            'user_id' => $other->id,
            'name' => 'Theirs',
            'storage_path' => 'documents/2/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 5,
        ]);

        $response = $this->asUser($user)->getJson('/api/documents?per_page=100');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mine');
    }

    public function test_index_supports_pagination(): void
    {
        $user = User::factory()->create();

        for ($i = 1; $i <= 12; $i++) {
            Document::query()->create([
                'user_id' => $user->id,
                'name' => sprintf('Doc %02d', $i),
                'storage_path' => sprintf('documents/%d/%d/file.txt', $user->id, $i),
                'original_filename' => 'file.txt',
                'size' => $i,
            ]);
        }

        $response = $this->asUser($user)->getJson('/api/documents?page=2&per_page=10&sort=name&direction=asc');

        $response->assertOk()
            ->assertJsonPath('current_page', 2)
            ->assertJsonPath('per_page', 10)
            ->assertJsonPath('last_page', 2)
            ->assertJsonPath('total', 12)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Doc 11');
    }

    public function test_index_filters_by_name_contains(): void
    {
        $user = User::factory()->create();

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Quarterly report',
            'storage_path' => 'documents/1/a/report.pdf',
            'original_filename' => 'report.pdf',
            'size' => 100,
        ]);
        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Meeting notes',
            'storage_path' => 'documents/1/b/notes.txt',
            'original_filename' => 'notes.txt',
            'size' => 50,
        ]);

        $response = $this->asUser($user)->getJson(
            '/api/documents?filters[0][field]=name&filters[0][operator]=contains&filters[0][value]=report',
        );

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Quarterly report');
    }

    public function test_index_filters_by_single_tag(): void
    {
        $user = User::factory()->create();

        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Personal',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);

        $workDoc = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Work doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);
        $personalDoc = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Personal doc',
            'storage_path' => 'documents/1/b/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $workDoc->tags()->sync(['Work']);
        $personalDoc->tags()->sync(['Personal']);

        $response = $this->asUser($user)->getJson('/api/documents?tag=Work&per_page=100');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Work doc');
    }

    public function test_index_filters_by_multiple_tags(): void
    {
        $user = User::factory()->create();

        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Urgent',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);
        Tag::query()->create([
            'name' => 'Personal',
            'background_color' => '#222222',
            'text_color' => '#dddddd',
        ]);

        $workDoc = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Work doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);
        $urgentDoc = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Urgent doc',
            'storage_path' => 'documents/1/b/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);
        $personalDoc = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Personal doc',
            'storage_path' => 'documents/1/c/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $workDoc->tags()->sync(['Work']);
        $urgentDoc->tags()->sync(['Urgent']);
        $personalDoc->tags()->sync(['Personal']);

        $response = $this->asUser($user)->getJson('/api/documents?tags[]=Work&tags[]=Urgent&per_page=100&sort=name&direction=asc');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Urgent doc')
            ->assertJsonPath('data.1.name', 'Work doc');
    }

    public function test_index_sorts_by_size_desc(): void
    {
        $user = User::factory()->create();

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Small',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 50,
        ]);
        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Large',
            'storage_path' => 'documents/1/b/file.txt',
            'original_filename' => 'file.txt',
            'size' => 500,
        ]);

        $response = $this->asUser($user)->getJson('/api/documents?sort=size&direction=desc&per_page=100');

        $response->assertOk()
            ->assertJsonPath('data.0.name', 'Large')
            ->assertJsonPath('data.1.name', 'Small');
    }

    public function test_store_requires_authentication(): void
    {
        $this->postJson('/api/documents', [
            'name' => 'Guest doc',
        ])->assertUnauthorized();
    }

    public function test_store_validates_required_fields(): void
    {
        $user = User::factory()->create();

        $this->asUser($user)->postJson('/api/documents', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'file']);
    }

    public function test_store_rejects_invalid_tags(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->create('file.txt', 10, 'text/plain');

        $this->asUser($user)->post('/api/documents', [
            'name' => 'Doc',
            'file' => $file,
            'tags' => ['Missing tag'],
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['tags.0']);
    }

    /**
     * @return list<array{0: string}>
     */
    public static function invalidFilenameProvider(): array
    {
        return [
            'forbidden character <' => ['Report <final>'],
            'forbidden character >' => ['Report >final'],
            'forbidden character colon' => ['Report: final'],
            'forbidden character quote' => ['Report "final"'],
            'forbidden character slash' => ['Report/final'],
            'forbidden character backslash' => ['Report\\final'],
            'forbidden character pipe' => ['Report|final'],
            'forbidden character question mark' => ['Report?'],
            'forbidden character asterisk' => ['Report*'],
            'trailing dot' => ['Report.'],
            'reserved device name' => ['CON'],
            'blank after trim' => ['   '],
        ];
    }

    #[DataProvider('invalidFilenameProvider')]
    public function test_store_rejects_names_that_are_not_valid_file_names(string $invalidName): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->create('file.txt', 10, 'text/plain');

        $this->asUser($user)->post('/api/documents', [
            'name' => $invalidName,
            'file' => $file,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    #[DataProvider('invalidFilenameProvider')]
    public function test_update_rejects_names_that_are_not_valid_file_names(string $invalidName): void
    {
        $user = User::factory()->create();

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Original name',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->asUser($user)->putJson("/api/documents/{$document->id}", [
            'name' => $invalidName,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_store_creates_document_with_tags_and_persists_file(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();

        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $file = UploadedFile::fake()->createWithContent('notes.txt', 'test');

        $response = $this->asUser($user)->post('/api/documents', [
            'name' => 'My notes',
            'file' => $file,
            'tags' => ['Work'],
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'My notes')
            ->assertJsonPath('original_filename', 'notes.txt')
            ->assertJsonPath('tags.0.name', 'Work');

        $document = Document::query()->where('user_id', $user->id)->first();
        $this->assertNotNull($document);
        Storage::disk('local')->assertExists($document->storage_path);
        $this->assertSame('test', Storage::disk('local')->get($document->storage_path));
    }

    public function test_store_assigns_incremented_name_when_duplicate_exists_for_same_user(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'test',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'test (1)',
            'storage_path' => 'documents/1/b/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $file = UploadedFile::fake()->create('file.txt', 10, 'text/plain');

        $response = $this->asUser($user)->post('/api/documents', [
            'name' => 'test',
            'file' => $file,
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'test (2)')
            ->assertJsonPath('user.login', $user->login);

        $this->assertDatabaseHas('documents', [
            'user_id' => $user->id,
            'name' => 'test (2)',
        ]);
    }

    public function test_store_accepts_pdf_upload(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();

        $file = UploadedFile::fake()->create('report.pdf', 512, 'application/pdf');

        $response = $this->asUser($user)->post('/api/documents', [
            'name' => 'Quarterly report',
            'file' => $file,
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'Quarterly report')
            ->assertJsonPath('original_filename', 'report.pdf');
    }

    public function test_store_keeps_requested_name_when_no_conflict_for_user(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $other = User::factory()->create();

        Document::query()->create([
            'user_id' => $other->id,
            'name' => 'shared',
            'storage_path' => 'documents/2/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $file = UploadedFile::fake()->create('file.txt', 10, 'text/plain');

        $response = $this->asUser($user)->post('/api/documents', [
            'name' => 'shared',
            'file' => $file,
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'shared');
    }

    public function test_index_includes_user_login(): void
    {
        $user = User::factory()->create(['login' => 'alice']);

        Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 5,
        ]);

        $response = $this->asUser($user)->getJson('/api/documents?per_page=10');

        $response->assertOk()
            ->assertJsonPath('data.0.user.login', 'alice');
    }

    public function test_show_returns_document_with_tags(): void
    {
        $user = User::factory()->create();

        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Report',
            'storage_path' => 'documents/1/a/report.pdf',
            'original_filename' => 'report.pdf',
            'size' => 100,
        ]);
        $document->tags()->sync(['Work']);

        $response = $this->asUser($user)->getJson("/api/documents/{$document->id}");

        $response->assertOk()
            ->assertJsonPath('id', $document->id)
            ->assertJsonPath('name', 'Report')
            ->assertJsonPath('tags.0.name', 'Work')
            ->assertJsonPath('user.login', $user->login);
    }

    public function test_show_returns_not_found_for_other_users_document(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $document = Document::query()->create([
            'user_id' => $owner->id,
            'name' => 'Private',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->asUser($other)->getJson("/api/documents/{$document->id}")
            ->assertNotFound();
    }

    public function test_show_requires_authentication(): void
    {
        $user = User::factory()->create();
        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->getJson("/api/documents/{$document->id}")->assertUnauthorized();
    }

    public function test_download_returns_file_named_after_document_name(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $path = 'documents/1/test/notes.txt';
        Storage::disk('local')->put($path, 'test');

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Notes',
            'storage_path' => $path,
            'original_filename' => 'notes.txt',
            'size' => 4,
        ]);

        $response = $this->asUser($user)->get("/api/documents/{$document->id}/download");

        $response->assertOk()
            ->assertDownload('Notes.txt');
        $this->assertSame('test', $response->streamedContent());
    }

    public function test_download_uses_document_name_even_without_extension(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $path = 'documents/1/test/data';
        Storage::disk('local')->put($path, 'test');

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Plain data',
            'storage_path' => $path,
            'original_filename' => 'data',
            'size' => 4,
        ]);

        $response = $this->asUser($user)->get("/api/documents/{$document->id}/download");

        $response->assertOk()
            ->assertDownload('Plain data');
    }

    public function test_download_returns_not_found_for_other_users_document(): void
    {
        Storage::fake('local');

        $owner = User::factory()->create();
        $other = User::factory()->create();
        $path = 'documents/1/test/file.txt';
        Storage::disk('local')->put($path, 'secret');

        $document = Document::query()->create([
            'user_id' => $owner->id,
            'name' => 'Private',
            'storage_path' => $path,
            'original_filename' => 'file.txt',
            'size' => 6,
        ]);

        $this->asUser($other)->get("/api/documents/{$document->id}/download")
            ->assertNotFound();
    }

    public function test_download_requires_authentication(): void
    {
        $user = User::factory()->create();
        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->getJson("/api/documents/{$document->id}/download")->assertUnauthorized();
    }

    public function test_update_changes_name(): void
    {
        $user = User::factory()->create();

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Old name',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $response = $this->asUser($user)->putJson("/api/documents/{$document->id}", [
            'name' => 'New name',
        ]);

        $response->assertOk()
            ->assertJsonPath('name', 'New name');

        $this->assertDatabaseHas('documents', [
            'id' => $document->id,
            'name' => 'New name',
        ]);
    }

    public function test_update_syncs_tags(): void
    {
        $user = User::factory()->create();

        Tag::query()->create([
            'name' => 'Work',
            'background_color' => '#000000',
            'text_color' => '#ffffff',
        ]);
        Tag::query()->create([
            'name' => 'Personal',
            'background_color' => '#111111',
            'text_color' => '#eeeeee',
        ]);

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);
        $document->tags()->sync(['Work']);

        $response = $this->asUser($user)->putJson("/api/documents/{$document->id}", [
            'tags' => ['Personal'],
        ]);

        $response->assertOk()
            ->assertJsonCount(1, 'tags')
            ->assertJsonPath('tags.0.name', 'Personal');

        $this->assertDatabaseHas('document_tag', [
            'document_id' => $document->id,
            'tag_name' => 'Personal',
        ]);
        $this->assertDatabaseMissing('document_tag', [
            'document_id' => $document->id,
            'tag_name' => 'Work',
        ]);
    }

    public function test_update_returns_not_found_for_other_users_document(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $document = Document::query()->create([
            'user_id' => $owner->id,
            'name' => 'Private',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->asUser($other)->putJson("/api/documents/{$document->id}", [
            'name' => 'Hacked',
        ])->assertNotFound();
    }

    public function test_update_requires_authentication(): void
    {
        $user = User::factory()->create();
        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->putJson("/api/documents/{$document->id}", [
            'name' => 'Guest edit',
        ])->assertUnauthorized();
    }

    public function test_destroy_deletes_document_and_file(): void
    {
        Storage::fake('local');

        $user = User::factory()->create();
        $path = 'documents/1/test/file.txt';
        Storage::disk('local')->put($path, 'content');

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Remove me',
            'storage_path' => $path,
            'original_filename' => 'file.txt',
            'size' => 7,
        ]);

        $response = $this->asUser($user)->deleteJson("/api/documents/{$document->id}");

        $response->assertOk()
            ->assertJsonPath('message', 'Document deleted successfully.');

        $this->assertDatabaseMissing('documents', ['id' => $document->id]);
        Storage::disk('local')->assertMissing($path);
    }

    public function test_destroy_returns_not_found_for_other_users_document(): void
    {
        Storage::fake('local');

        $owner = User::factory()->create();
        $other = User::factory()->create();
        $path = 'documents/1/test/file.txt';
        Storage::disk('local')->put($path, 'content');

        $document = Document::query()->create([
            'user_id' => $owner->id,
            'name' => 'Private',
            'storage_path' => $path,
            'original_filename' => 'file.txt',
            'size' => 7,
        ]);

        $this->asUser($other)->deleteJson("/api/documents/{$document->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('documents', ['id' => $document->id]);
        Storage::disk('local')->assertExists($path);
    }

    public function test_destroy_requires_authentication(): void
    {
        $user = User::factory()->create();
        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => 'Doc',
            'storage_path' => 'documents/1/a/file.txt',
            'original_filename' => 'file.txt',
            'size' => 10,
        ]);

        $this->deleteJson("/api/documents/{$document->id}")->assertUnauthorized();
    }

    private function asUser(User $user): static
    {
        $token = $user->createToken('test')->plainTextToken;

        return $this->withHeader('Authorization', 'Bearer '.$token);
    }
}
