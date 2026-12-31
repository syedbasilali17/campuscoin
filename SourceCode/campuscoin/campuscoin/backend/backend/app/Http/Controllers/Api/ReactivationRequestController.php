<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ReactivationRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ReactivationRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $user = User::where(
            'email',
            strtolower($validated['email'])
        )
            ->where('role', 'student')
            ->first();

        if (
            !$user ||
            !Hash::check(
                $validated['password'],
                $user->password
            )
        ) {
            return response()->json([
                'message' =>
                    'Unable to verify your account credentials.',
            ], 422);
        }

        if ($user->is_active) {
            return response()->json([
                'message' =>
                    'Your account is already active.',
            ], 422);
        }

        $existingRequest = ReactivationRequest::where(
            'user_id',
            $user->id
        )
            ->where('status', 'pending')
            ->first();

        if ($existingRequest) {
            return response()->json([
                'message' =>
                    'Your reactivation request is already pending.',
                'request_status' => 'pending',
            ], 409);
        }

        $reactivationRequest =
            ReactivationRequest::create([
                'user_id' => $user->id,
                'message' =>
                    $validated['message'] ?? null,
                'status' => 'pending',
            ]);

        return response()->json([
            'success' => true,
            'message' =>
                'Reactivation request sent successfully.',
            'request' => [
                'id' => $reactivationRequest->id,
                'status' => $reactivationRequest->status,
                'created_at' =>
                    $reactivationRequest->created_at,
            ],
        ], 201);
    }
}