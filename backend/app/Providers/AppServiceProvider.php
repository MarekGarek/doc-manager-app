<?php

namespace App\Providers;

use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDevelopmentServerUploads();
    }

    /**
     * `php artisan serve` runs the PHP built-in server in a separate process.
     * That process only receives the environment variables listed in
     * ServeCommand::$passthroughVariables, so without this it loses TMP/TEMP
     * (no temp file for uploads) and never sees php.ini.d/uploads.ini
     * (2M upload limit from the system php.ini).
     */
    private function configureDevelopmentServerUploads(): void
    {
        if (! $this->app->runningInConsole() || ! class_exists(ServeCommand::class)) {
            return;
        }

        ServeCommand::$passthroughVariables = array_values(array_unique([
            ...ServeCommand::$passthroughVariables,
            'PHP_INI_SCAN_DIR',
            'TMP',
            'TEMP',
            'TMPDIR',
        ]));

        $scanDirectory = $this->app->basePath('php.ini.d');

        if (is_dir($scanDirectory)) {
            $_ENV['PHP_INI_SCAN_DIR'] = $scanDirectory;
            $_SERVER['PHP_INI_SCAN_DIR'] = $scanDirectory;
        }
    }
}
