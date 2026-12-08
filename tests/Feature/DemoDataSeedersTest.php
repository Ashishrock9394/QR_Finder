<?php

namespace Tests\Feature;

use App\Models\QRCode;
use App\Models\VCard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoDataSeedersTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_registers_five_items_and_three_cards_with_distinct_templates(): void
    {
        Storage::fake('public');

        $this->seed();
        $this->seed();

        $this->assertDatabaseCount('qr_codes', 5);
        $this->assertDatabaseCount('v_cards', 3);
        $this->assertDatabaseCount('users', 3);

        $this->assertSame(
            ['Buddy (Dog)', 'Car Key', 'Personal Laptop', 'Travel Bag', 'Work Laptop'],
            QRCode::query()->orderBy('item_name')->pluck('item_name')->all()
        );

        $cards = VCard::query()->with('template')->get();

        $this->assertSame(3, $cards->pluck('template_id')->unique()->count());
        $this->assertSame(['paid'], $cards->pluck('payment_status')->unique()->all());
        $this->assertTrue($cards->every(fn (VCard $card): bool => $card->paid_at !== null));
        $this->assertSame(
            ['Aurum Luxe', 'Noir Signature', 'Tide Studio'],
            $cards->pluck('template.name')->sort()->values()->all()
        );

        foreach (QRCode::query()->pluck('qr_code_image_path') as $path) {
            Storage::disk('public')->assertExists($path);
            $this->assertStringContainsString('<svg', Storage::disk('public')->get($path));
        }

        foreach ($cards->pluck('qr_image') as $path) {
            Storage::disk('public')->assertExists($path);
            $this->assertStringContainsString('<svg', Storage::disk('public')->get($path));
        }
    }
}
