<?php

namespace Database\Seeders;

use App\Models\CardTemplate;
use App\Models\User;
use App\Models\VCard;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class VisitingCardsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::query()->where('email', 'user@gmail.com')->firstOrFail();

        $cards = [
            [
                'qr_code' => 'DEMO-CARD-NOIR-SIGNATURE',
                'template_key' => 'elegant_dark',
                'name' => $user->name,
                'designation' => 'Software Engineer',
                'company_name' => 'QR Finder',
                'website' => 'https://example.com',
                'address' => 'Bengaluru, India',
            ],
            [
                'qr_code' => 'DEMO-CARD-AURUM-LUXE',
                'template_key' => 'luxury_gold',
                'name' => $user->name,
                'designation' => 'Business Consultant',
                'company_name' => 'Aurum Ventures',
                'website' => 'https://example.com',
                'address' => 'Mumbai, India',
            ],
            [
                'qr_code' => 'DEMO-CARD-TIDE-STUDIO',
                'template_key' => 'modern_split',
                'name' => $user->name,
                'designation' => 'Product Designer',
                'company_name' => 'Tide Studio',
                'website' => 'https://example.com',
                'address' => 'Pune, India',
            ],
        ];

        foreach ($cards as $card) {
            $template = CardTemplate::query()
                ->where('template_key', $card['template_key'])
                ->firstOrFail();
            $qrImagePath = 'v_cards/qrs/'.$card['qr_code'].'.svg';
            $qrImage = QrCode::format('svg')
                ->size(300)
                ->generate(url('/v-cards/'.rawurlencode($card['qr_code'])));

            if (! Storage::disk('public')->put($qrImagePath, $qrImage)) {
                throw new \RuntimeException("Unable to save demo visiting card QR image: {$qrImagePath}");
            }

            VCard::updateOrCreate(
                ['qr_code' => $card['qr_code']],
                [
                    'user_id' => $user->id,
                    'template_id' => $template->id,
                    'name' => $card['name'],
                    'designation' => $card['designation'],
                    'company_name' => $card['company_name'],
                    'mobile' => $user->mobile,
                    'email' => $user->email,
                    'website' => $card['website'],
                    'address' => $card['address'],
                    'qr_image' => $qrImagePath,
                    'payment_status' => 'paid',
                    'paid_at' => now(),
                ]
            );
        }
    }
}
