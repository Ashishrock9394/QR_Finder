<?php

// app/Http/Controllers/UserController.php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateUserProfileRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    public function updateProfile(UpdateUserProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $profileImage = $validated['profile_image'] ?? null;
        unset($validated['profile_image']);

        if ($profileImage) {
            $profileImagePath = $profileImage->store('profile-images', 'public');

            if (! $profileImagePath) {
                throw new \RuntimeException('Unable to store the profile image.');
            }

            $previousProfileImagePath = $user->profile_image;
            $validated['profile_image'] = $profileImagePath;
        }

        $user->update($validated);

        if (isset($profileImagePath) && $previousProfileImagePath) {
            Storage::disk('public')->delete($previousProfileImagePath);
        }

        return response()->json(['message' => 'Profile updated successfully', 'user' => $user->fresh()]);
    }

    public function updatePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required',
            'new_password' => 'required|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = Auth::user();

        if (! Hash::check($request->current_password, $user->password)) {
            return response()->json(['error' => 'Current password is incorrect'], 422);
        }

        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        return response()->json(['message' => 'Password updated successfully']);
    }
}
