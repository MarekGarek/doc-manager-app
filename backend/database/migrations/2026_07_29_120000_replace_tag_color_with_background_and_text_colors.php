<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('tags')) {
            return;
        }

        if (! Schema::hasColumn('tags', 'background_color')) {
            Schema::table('tags', function (Blueprint $table) {
                $table->string('background_color', 32)->nullable();
                $table->string('text_color', 32)->nullable();
            });
        }

        if (Schema::hasColumn('tags', 'color')) {
            $tags = DB::table('tags')->get(['name', 'color']);
            foreach ($tags as $tag) {
                DB::table('tags')
                    ->where('name', $tag->name)
                    ->update([
                        'background_color' => '#fde68a',
                        'text_color' => $tag->color,
                    ]);
            }

            Schema::table('tags', function (Blueprint $table) {
                $table->dropColumn('color');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('tags')) {
            return;
        }

        if (! Schema::hasColumn('tags', 'color')) {
            Schema::table('tags', function (Blueprint $table) {
                $table->string('color', 32)->nullable();
            });

            $tags = DB::table('tags')->get(['name', 'text_color']);
            foreach ($tags as $tag) {
                DB::table('tags')
                    ->where('name', $tag->name)
                    ->update(['color' => $tag->text_color ?? '#92400e']);
            }
        }

        if (Schema::hasColumn('tags', 'background_color')) {
            Schema::table('tags', function (Blueprint $table) {
                $table->dropColumn(['background_color', 'text_color']);
            });
        }
    }
};
