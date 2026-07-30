<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Users\UpdateListPagePreferencesRequest;
use App\Services\Users\ListPagePreferencesService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ListPagePreferencesController extends Controller
{
    public function __construct(
        private readonly ListPagePreferencesService $listPagePreferencesService,
    ) {
        //
    }

    public function show(Request $request): JsonResponse
    {
        return response()->json(
            $this->listPagePreferencesService->get($request->user()),
        );
    }

    public function update(
        UpdateListPagePreferencesRequest $request,
        string $page,
    ): JsonResponse {
        $preferences = $request->validated();

        if ($request->has('filters.columns')) {
            $preferences['filters'] ??= [];
            $preferences['filters']['columns'] = $request->input('filters.columns', []);
        }

        $preferences = $this->listPagePreferencesService->updatePage(
            $request->user(),
            $page,
            $preferences,
        );

        return response()->json($preferences);
    }
}
