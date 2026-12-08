<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRecoveryLogRequest;
use App\Models\QRCode;
use App\Models\RecoveryLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class RecoveryLogController extends Controller
{
    public function store(StoreRecoveryLogRequest $request, string $identifier): JsonResponse
    {
        $qrCode = QRCode::where('qr_code', $identifier)->firstOrFail();
        $visitor = Auth::guard('sanctum')->user();

        if ($visitor && $qrCode->user_id === $visitor->id) {
            return response()->json(['message' => 'Item owners do not need to submit a recovery report.'], 403);
        }

        $validated = $request->validated();
        $recoveryLog = DB::transaction(function () use ($qrCode, $visitor, $validated, $request): RecoveryLog {
            $recoveryLog = $qrCode->recoveryLogs()->create([
                'visitor_user_id' => $visitor?->id,
                'visitor_name' => $validated['name'],
                'visitor_phone' => $validated['contact_phone'],
                'details' => $validated['details'],
                'ip_address' => $request->ip(),
            ]);

            if ($qrCode->user) {
                $qrCode->user->notifications()->create([
                    'title' => 'New recovery report for an item',
                    'message' => "{$validated['name']} ({$validated['contact_phone']}) offered to help return {$qrCode->item_name}. Details: {$validated['details']}",
                    'type' => 'info',
                ]);
            }

            return $recoveryLog;
        });

        return response()->json([
            'message' => $qrCode->user_id
                ? 'Thank you. The owner has been notified of your recovery information.'
                : 'Thank you. Your recovery information has been saved, but this item is not linked to an owner.',
            'data' => $recoveryLog,
        ], 201);
    }

    public function index(Request $request, QRCode $qrCode): JsonResponse
    {
        abort_unless($qrCode->user_id === $request->user()->id, 403);

        return response()->json(
            $qrCode->recoveryLogs()->latest()->get()
        );
    }
}
