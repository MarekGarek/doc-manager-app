# Doc Manager – Backend

Laravel API (PHP 8.3+).

## Setup (prvýkrát)

- `composer install`
- `copy .env.example .env`
- `php artisan key:generate`
- V MySQL vytvor databázy `doc_manager` a `doc_manager_test` (ak ešte neexistujú), v `.env` nastav `DB_*`

## Databáza a dev server

Spusti v `backend/` v tomto poradí:

1. **Tabuľky** — zruší všetky tabuľky a vytvorí `users`, `personal_access_tokens` (+ `migrations`):
   - `php artisan migrate:fresh`
2. **Seed** — vloží testovacie používatele (heslá sa hashujú automaticky):
   - `php artisan db:seed`
   - `Test` / `test`
   - `admin` / `admin`
3. **Backend**:
   - `php artisan serve` → http://127.0.0.1:8000

Na prázdnej DB môžeš použiť len `php artisan migrate` (bez `fresh`), ak nechceš predtým dropovať tabuľky.

## Testy

V `backend/`: `php artisan test` (používa DB `doc_manager_test` z `phpunit.xml`, nie `doc_manager`).