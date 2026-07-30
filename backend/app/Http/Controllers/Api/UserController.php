<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Users\IndexUsersRequest;
use App\Services\Users\UserService;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    public function __construct(private readonly UserService $userService)
    {
        //
    }

    public function index(IndexUsersRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $page = (int) ($validated['page'] ?? 1);
        $perPage = (int) ($validated['per_page'] ?? 10);
        $sort = (string) ($validated['sort'] ?? 'login');
        $direction = (string) ($validated['direction'] ?? 'asc');
        /** @var list<array{field: string, operator: string, value: string}> $filters */
        $filters = $validated['filters'] ?? [];

        $paginator = $this->userService->listPaginated(
            $page,
            $perPage,
            $sort,
            $direction,
            $filters,
        );

        return response()->json($paginator);
    }
}
