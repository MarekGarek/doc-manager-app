<?php

namespace Database\Seeders;

use App\Models\Document;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentSeeder extends Seeder
{
    /**
     * @var list<string>
     */
    private const DOCUMENT_USER_LOGINS = [
        'Test',
        'User',
        'captain_paperclip',
        'doc_wizard',
        'file_ninja',
        'archive_queen',
        'pdf_pirate',
    ];

    /**
     * @var array<string, list<array{name: string, filename: string, content: string, tags: list<string>}>>
     */
    private const DOCUMENTS_BY_LOGIN = [
        'Test' => [
            [
                'name' => 'Q3 roadmap notes',
                'filename' => 'q3-roadmap.txt',
                'content' => "Q3 priorities\n- Ship document filters\n- Polish mobile tables\n- Add bulk tag editor\n",
                'tags' => ['Work', 'Draft'],
            ],
            [
                'name' => 'Team standup summary',
                'filename' => 'standup-2026-08-01.md',
                'content' => "# Standup — Aug 1\n\n- Backend: document download endpoint verified\n- Frontend: table header actions shipped\n",
                'tags' => ['Work', 'Meeting'],
            ],
            [
                'name' => 'Expense report August',
                'filename' => 'expenses-august.csv',
                'content' => "date,category,amount,note\n2026-08-01,Software,29.00,IDE license\n2026-08-02,Travel,42.50,Train ticket\n",
                'tags' => ['Finance', 'Work', 'Review'],
            ],
            [
                'name' => 'Empty scratch pad',
                'filename' => 'scratch.txt',
                'content' => '',
                'tags' => ['Personal'],
            ],
        ],
        'User' => [
            [
                'name' => 'Holiday packing list',
                'filename' => 'packing-list.txt',
                'content' => "Passport\nCharger\nSunglasses\nNotebook\n",
                'tags' => ['Travel', 'Personal'],
            ],
            [
                'name' => 'Gym routine',
                'filename' => 'gym-routine.md',
                'content' => "## Week plan\n\n- Mon: legs\n- Wed: upper body\n- Fri: cardio\n",
                'tags' => ['Health', 'Hobby'],
            ],
            [
                'name' => 'Book highlights',
                'filename' => 'book-highlights.json',
                'content' => '{"title":"The Pragmatic Programmer","quotes":["Fix the problem, not the blame.","Don\'t live with broken windows."]}',
                'tags' => ['Hobby', 'Personal', 'Archive'],
            ],
            [
                'name' => 'Dentist appointment',
                'filename' => 'dentist-reminder.txt',
                'content' => "Dentist — Tuesday 10:30\nBring insurance card.\n",
                'tags' => ['Health', 'Personal', 'Urgent'],
            ],
        ],
        'captain_paperclip' => [
            [
                'name' => 'Stapler inventory',
                'filename' => 'stapler-count.csv',
                'content' => "desk,staplers,paperclips\nA1,2,47\nB3,1,120\n",
                'tags' => ['Work', 'Archive'],
            ],
            [
                'name' => 'Memo: please unjam printer',
                'filename' => 'printer-memo.txt',
                'content' => "If the printer jams again, check tray 2 before calling IT.\n",
                'tags' => ['Work', 'Urgent'],
            ],
            [
                'name' => 'Supply order draft',
                'filename' => 'supply-order.pdf',
                'content' => "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 300 144]>>endobj\nxref\n0 4\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n0\n%%EOF\n",
                'tags' => ['Work', 'Draft', 'Finance'],
            ],
        ],
        'doc_wizard' => [
            [
                'name' => 'Spellbook of filenames',
                'filename' => 'filename-spells.md',
                'content' => "# Naming charms\n\nUse kebab-case for uploads.\nAvoid spaces in archives.\n",
                'tags' => ['Hobby', 'Draft'],
            ],
            [
                'name' => 'Client onboarding checklist',
                'filename' => 'onboarding.txt',
                'content' => "1. Create account\n2. Upload signed contract\n3. Assign tags\n4. Send welcome email\n",
                'tags' => ['Client', 'Work', 'Review'],
            ],
            [
                'name' => 'API smoke test log',
                'filename' => 'api-smoke.json',
                'content' => '{"runs":[{"endpoint":"/api/documents","status":200},{"endpoint":"/api/tags","status":200}]}',
                'tags' => ['Work', 'Done'],
            ],
        ],
        'file_ninja' => [
            [
                'name' => 'Silent rename technique',
                'filename' => 'rename-notes.txt',
                'content' => "Batch rename only after backup.\nNever trust a folder named final_final_v2.\n",
                'tags' => ['Work', 'Archive'],
            ],
            [
                'name' => 'Quarterly backup manifest',
                'filename' => 'backup-manifest.csv',
                'content' => "path,size,checksum\n/home/docs,2048,abc123\n/archive/2026,8192,def456\n",
                'tags' => ['Work', 'Archive', 'Done', 'Review'],
            ],
        ],
        'archive_queen' => [
            [
                'name' => 'Royal retention policy',
                'filename' => 'retention-policy.pdf',
                'content' => "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 300 144]>>endobj\nxref\n0 4\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n0\n%%EOF\n",
                'tags' => ['Legal', 'Archive', 'Work'],
            ],
            [
                'name' => 'Box labels spring 2026',
                'filename' => 'box-labels.txt',
                'content' => "Box A — tax 2024\nBox B — contracts\nBox C — photos\n",
                'tags' => ['Archive', 'Personal'],
            ],
            [
                'name' => 'Museum donation letter',
                'filename' => 'donation-letter.md',
                'content' => "Dear curator,\n\nPlease find attached the inventory of donated periodicals.\n",
                'tags' => ['Personal', 'Archive', 'Draft'],
            ],
        ],
        'pdf_pirate' => [
            [
                'name' => 'Treasure map coordinates',
                'filename' => 'coordinates.txt',
                'content' => "Lat: 48.1486\nLng: 17.1077\nX marks the scanned PDFs.\n",
                'tags' => ['Hobby', 'Travel'],
            ],
            [
                'name' => 'Crew manifest',
                'filename' => 'crew-manifest.csv',
                'content' => "name,role,ship\nAnne,Quartermaster,Sea Serpent\nBen,Lookout,Sea Serpent\n",
                'tags' => ['Hobby', 'Draft', 'Family'],
            ],
            [
                'name' => 'Captured invoice',
                'filename' => 'captured-invoice.pdf',
                'content' => "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 300 144]>>endobj\nxref\n0 4\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n0\n%%EOF\n",
                'tags' => ['Invoice', 'Finance', 'Work', 'Urgent'],
            ],
        ],
    ];

    public function run(): void
    {
        foreach (self::DOCUMENT_USER_LOGINS as $login) {
            $user = User::query()->where('login', $login)->first();
            if ($user === null) {
                continue;
            }

            $this->clearDocumentsForUser($user);

            foreach (self::DOCUMENTS_BY_LOGIN[$login] as $definition) {
                $this->createDocument($user, $definition);
            }
        }
    }

    private function clearDocumentsForUser(User $user): void
    {
        $user->documents()->each(function (Document $document): void {
            Storage::disk('local')->delete($document->storage_path);
            $document->delete();
        });
    }

    /**
     * @param  array{name: string, filename: string, content: string, tags: list<string>}  $definition
     */
    private function createDocument(User $user, array $definition): void
    {
        $directory = sprintf('documents/%d/%s', $user->id, Str::uuid());
        $storagePath = $directory.'/'.$definition['filename'];
        $content = $definition['content'];

        Storage::disk('local')->put($storagePath, $content);

        $document = Document::query()->create([
            'user_id' => $user->id,
            'name' => $definition['name'],
            'storage_path' => $storagePath,
            'original_filename' => $definition['filename'],
            'size' => strlen($content),
        ]);

        $document->tags()->sync($definition['tags']);
    }
}
