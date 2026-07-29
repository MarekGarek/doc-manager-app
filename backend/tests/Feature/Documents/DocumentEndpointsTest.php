<?php

namespace Tests\Feature\Documents;

use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class DocumentEndpointsTest extends TestCase
{
    use RefreshDatabase;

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

    private function asUser(User $user): static
    {
        $token = $user->createToken('test')->plainTextToken;

        return $this->withHeader('Authorization', 'Bearer '.$token);
    }
}
