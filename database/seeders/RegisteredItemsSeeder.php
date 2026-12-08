<?php

namespace Database\Seeders;

use App\Models\QRCode;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class RegisteredItemsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::query()->where('email', 'user@gmail.com')->firstOrFail();

        $items = [
            [
                'qr_code' => 'DEMO-ITEM-WORK-LAPTOP',
                'item_name' => 'Work Laptop',
                'category' => 'Electronics',
                'item_description' => 'Silver Dell laptop with a small QR Finder sticker.',
                'emergency_message' => 'Please contact me if you find my work laptop.',
            ],
            [
                'qr_code' => 'DEMO-ITEM-PERSONAL-LAPTOP',
                'item_name' => 'Personal Laptop',
                'category' => 'Electronics',
                'item_description' => 'Black personal laptop in a protective sleeve.',
                'emergency_message' => 'Please contact me if you find my personal laptop.',
            ],
            [
                'qr_code' => 'DEMO-ITEM-DOG-BUDDY',
                'item_name' => 'Buddy (Dog)',
                'category' => 'Pet',
                'item_description' => 'Friendly brown dog wearing a blue collar.',
                'emergency_message' => 'Please contact me if Buddy is found.',
            ],
            [
                'qr_code' => 'DEMO-ITEM-CAR-KEY',
                'item_name' => 'Car Key',
                'category' => 'Keys',
                'item_description' => 'Black remote key fob with a silver key ring.',
                'emergency_message' => 'Please contact me if you find my car key.',
            ],
            [
                'qr_code' => 'DEMO-ITEM-TRAVEL-BAG',
                'item_name' => 'Travel Bag',
                'category' => 'Bag',
                'item_description' => 'Navy blue carry-on bag with a front pocket.',
                'emergency_message' => 'Please contact me if you find my travel bag.',
            ],
        ];

        foreach ($items as $item) {
            $qrCodeImagePath = 'qr-codes/demo/'.$item['qr_code'].'.svg';
            $qrCodeImage = \SimpleSoftwareIO\QrCode\Facades\QrCode::format('svg')
                ->size(400)
                ->generate(url('/qr-view/'.rawurlencode($item['qr_code'])));

            if (! Storage::disk('public')->put($qrCodeImagePath, $qrCodeImage)) {
                throw new \RuntimeException("Unable to save demo QR image: {$qrCodeImagePath}");
            }

            QRCode::updateOrCreate(
                ['qr_code' => $item['qr_code']],
                [
                    ...$item,
                    'user_id' => $user->id,
                    'agent_id' => null,
                    'contact_name' => $user->name,
                    'contact_email' => $user->email,
                    'contact_phone' => $user->mobile,
                    'address' => 'Demo Address, Bengaluru, India',
                    'status' => 'active',
                    'qr_code_image_path' => $qrCodeImagePath,
                    'registration_timestamp' => now(),
                ]
            );
        }
    }
}
