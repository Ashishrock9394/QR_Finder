<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class UserProfileUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_and_agents_can_update_profile_with_a_photo(): void
    {
        Storage::fake('public');

        foreach (['user', 'agent'] as $role) {
            $user = User::factory()->create([
                'role' => $role,
                'status' => 'active',
                'email' => "{$role}@example.com",
            ]);

            $response = $this->actingAs($user, 'sanctum')->post('/api/user/profile', [
                '_method' => 'PUT',
                'name' => ucfirst($role).' Updated',
                'email' => $user->email,
                'mobile' => '5551234567',
                'profile_image' => UploadedFile::fake()->image("{$role}.jpg"),
            ]);

            $response->assertOk()
                ->assertJsonPath('user.name', ucfirst($role).' Updated')
                ->assertJsonPath('user.mobile', '5551234567');

            $profileImagePath = $response->json('user.profile_image');
            $this->assertNotEmpty($profileImagePath);
            Storage::disk('public')->assertExists($profileImagePath);
            $this->assertDatabaseHas('users', [
                'id' => $user->id,
                'profile_image' => $profileImagePath,
            ]);
        }
    }
}
