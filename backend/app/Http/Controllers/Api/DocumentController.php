<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Documents\IndexDocumentsRequest;
use App\Http\Requests\Documents\StoreDocumentRequest;
use App\Http\Requests\Documents\UpdateDocumentRequest;
use App\Models\Document;
use App\Services\Documents\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentController extends Controller
{
    public function __construct(private readonly DocumentService $documentService)
    {
        //
    }

    public function index(IndexDocumentsRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $page = (int) ($validated['page'] ?? 1);
        $perPage = (int) ($validated['per_page'] ?? 10);
        $tagNames = $validated['tags'] ?? [];
        if (count($tagNames) === 0 && ! empty($validated['tag'] ?? null)) {
            $tagNames = [(string) $validated['tag']];
        }
        $sort = (string) ($validated['sort'] ?? 'id');
        $direction = (string) ($validated['direction'] ?? 'asc');
        /** @var list<array{field: string, operator: string, value: string}> $filters */
        $filters = $validated['filters'] ?? [];

        $paginator = $this->documentService->listForUser(
            $request->user(),
            $tagNames,
            $page,
            $perPage,
            $sort,
            $direction,
            $filters,
        );

        return response()->json($paginator);
    }

    public function store(StoreDocumentRequest $request): JsonResponse
    {
        $validated = $request->validated();
        /** @var \Illuminate\Http\UploadedFile $file */
        $file = $validated['file'];

        $document = $this->documentService->create(
            $request->user(),
            [
                'name' => $validated['name'],
                'tags' => $validated['tags'] ?? [],
            ],
            $file,
        );

        return response()->json($document, 201);
    }

    public function show(Request $request, Document $document): JsonResponse
    {
        $this->documentService->assertOwnedByUser($document, $request->user());
        $document->load(['tags', 'user:id,login']);

        return response()->json($document);
    }

    public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
    {
        $this->documentService->assertOwnedByUser($document, $request->user());

        $document = $this->documentService->update($document, $request->validated());

        return response()->json($document);
    }

    public function destroy(Request $request, Document $document): JsonResponse
    {
        $this->documentService->assertOwnedByUser($document, $request->user());
        $this->documentService->delete($document);

        return response()->json([
            'message' => 'Document deleted successfully.',
        ]);
    }

    public function download(Request $request, Document $document): StreamedResponse
    {
        $this->documentService->assertOwnedByUser($document, $request->user());

        return Storage::disk('local')->download(
            $document->storage_path,
            $this->documentService->downloadFilename($document),
        );
    }
}
