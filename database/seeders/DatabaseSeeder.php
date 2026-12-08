<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(CardTemplateSeeder::class);
        $this->call(UserSeeder::class);
        $this->call(RegisteredItemsSeeder::class);
        $this->call(VisitingCardsSeeder::class);
    }
}
