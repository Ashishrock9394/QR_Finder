<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'ashishkumar9394@gmail.com'],
            [
                'name' => 'Ashish Kumar',
                'mobile' => '9198552556',
                'password' => Hash::make('Admin@123'),
                'role' => 'admin',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'Ashish Kumar',
                'mobile' => '9198552556',
                'password' => Hash::make('user@123'),
                'role' => 'user',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );

        User::firstOrCreate(
            ['email' => 'agent@gmail.com'],
            [
                'name' => 'Ashish Agent',
                'mobile' => '9198552556',
                'password' => Hash::make('agent@123'),
                'role' => 'agent',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
    }
}
