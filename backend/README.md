# Doc Manager – Backend

Laravel API (PHP 8.3+).


## Setup (prvýkrát)

- `composer install`
- `copy .env.example .env`
- `php artisan key:generate`
- V MySQL vytvor databázy:
       `doc_manager` 
       `doc_manager_test` 
  (ak ešte neexistujú), v `.env` nastav `DB_*`




## Spustenie BE

V `backend/` v tomto poradí:

1. **Vytvorenie tabuliek** 
   — `php artisan migrate:fresh` (na existujúcej DB bez dropu: `php artisan migrate`)

2. **Seed databázy** 
   — `php artisan db:seed`

3. **Spustenie BE** 
   — `php artisan serve` → http://127.0.0.1:8000



## Testy

   - `php artisan test` 

(používa DB `doc_manager_test` z `phpunit.xml`, nie `doc_manager`)