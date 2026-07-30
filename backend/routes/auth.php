<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ListPagePreferencesController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);

    Route::get('/user/list-page-preferences', [ListPagePreferencesController::class, 'show']);
    Route::put('/user/list-page-preferences/{page}', [ListPagePreferencesController::class, 'update']);
});
