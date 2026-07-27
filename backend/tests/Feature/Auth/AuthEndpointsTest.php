<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase;

class AuthEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_user_and_returns_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'login' => 'newuser',
            'password' => 'secret',
        ]);

        $response->assertCreated()
            ->assertJsonStructure([
                'user' => ['id', 'login', 'created_at', 'updated_at'],
                'token',
            ])
            ->assertJsonPath('user.login', 'newuser');

        $this->assertDatabaseHas('users', ['login' => 'newuser']);
        $this->assertNotEmpty($response->json('token'));
        $this->assertNull($response->json('user.password'));
    }

    public function test_register_rejects_duplicate_login(): void
    {
        User::factory()->create(['login' => 'taken']);

        $response = $this->postJson('/api/auth/register', [
            'login' => 'taken',
            'password' => 'secret',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['login']);
    }

    public function test_login_returns_user_and_token_for_valid_credentials(): void
    {
        User::factory()->create([
            'login' => 'alice',
            'password' => 'correct',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'login' => 'alice',
            'password' => 'correct',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.login', 'alice')
            ->assertJsonStructure(['user', 'token']);

        $this->assertNotEmpty($response->json('token'));
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create([
            'login' => 'alice',
            'password' => 'correct',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'login' => 'alice',
            'password' => 'wrong',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['login']);
    }

    public function test_user_endpoint_returns_authenticated_user_with_bearer_token(): void
    {
        $user = User::factory()->create(['login' => 'bob']);
        $token = $user->createToken('auth_token')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user');

        $response->assertOk()
            ->assertJsonPath('id', $user->id)
            ->assertJsonPath('login', 'bob');
    }

    public function test_user_endpoint_rejects_unauthenticated_request(): void
    {
        $response = $this->getJson('/api/user');

        $response->assertUnauthorized();
    }

    /**
     * Simulates a page refresh: client keeps the token from login and calls GET /user.
     */
    public function test_token_from_login_can_restore_session_via_user_endpoint(): void
    {
        User::factory()->create([
            'login' => 'alice',
            'password' => 'correct',
        ]);

        $loginResponse = $this->postJson('/api/auth/login', [
            'login' => 'alice',
            'password' => 'correct',
        ]);

        $token = $loginResponse->json('token');

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user');

        $response->assertOk()
            ->assertJsonPath('login', 'alice');
    }

    public function test_logout_revokes_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('auth_token')->plainTextToken;

        $logoutResponse = $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/auth/logout');

        $logoutResponse->assertOk()
            ->assertJsonPath('message', 'Logged out successfully.');

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/user')
            ->assertUnauthorized();
    }

    public function test_logout_requires_authentication(): void
    {
        $response = $this->postJson('/api/auth/logout');

        $response->assertUnauthorized();
    }
}
