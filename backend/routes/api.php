<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

require __DIR__.'/auth.php';
require __DIR__.'/tags.php';
require __DIR__.'/documents.php';
require __DIR__.'/users.php';
