<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    /**
     * Create a new user and issue an API access token.
     *
     * @param  array{login: string, password: string}  $data
     * @return array{0: User, 1: string}
     */
    public function register(array $data): array
    {
        $user = User::create([
            'login' => $data['login'],
            'password' => $data['password'],
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return [$user, $token];
    }

    /**
     * Verify credentials and issue a new API access token.
     *
     * @param  array{login: string, password: string}  $data
     * @return array{0: User, 1: string}
     *
     * @throws ValidationException
     */
    public function login(array $data): array
    {
        $user = User::where('login', $data['login'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'login' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return [$user, $token];
    }

    /**
     * Revoke the access token used for the current request.
     */
    public function logout(User $user): void
    {
        $user->currentAccessToken()?->delete();
    }
}
