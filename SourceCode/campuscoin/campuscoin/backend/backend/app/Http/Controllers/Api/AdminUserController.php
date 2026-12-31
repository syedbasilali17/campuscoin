<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ReactivationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class AdminUserController extends Controller
{
    

    public function index(Request $request)
    {
        $students = User::where('role', 'student')
            ->select(
                'id',
                'name',
                'email',
                'is_active',
                'disabled_reason',
                'disabled_at',
                'created_at'
            )
            ->orderByDesc('created_at')
            ->get();


        $reactivationRequests = ReactivationRequest::with([
            'user:id,name,email,is_active,disabled_reason,disabled_at'
        ])
            ->where('status', 'pending')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'success' => true,

            'students' => $students,

            'total_students' => $students->count(),

            'reactivation_requests' => $reactivationRequests,

            'pending_requests_count' => $reactivationRequests->count(),
        ]);
    }



    public function updateStatus(Request $request, $id)
    {
        $student = User::where('role', 'student')
            ->findOrFail($id);

        $request->validate([
            'is_active' => 'required|boolean',

            'reason' => $request->boolean('is_active')
                ? 'nullable|string|max:1000'
                : 'required|string|min:5|max:1000',
        ]);

        $newStatus = $request->boolean('is_active');


      

        if ($newStatus) {

            DB::transaction(function () use ($student) {

                $student->is_active = true;
                $student->disabled_reason = null;
                $student->disabled_at = null;

                $student->save();


                ReactivationRequest::where(
                    'user_id',
                    $student->id
                )
                    ->where('status', 'pending')
                    ->update([
                        'status' => 'approved',
                        'reviewed_at' => now(),
                    ]);
            });

            return response()->json([
                'success' => true,

                'message' =>
                    'Student account enabled successfully.',

                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'is_active' => true,
                    'disabled_reason' => null,
                    'disabled_at' => null,
                ],
            ]);
        }


      

        DB::transaction(function () use ($student, $request) {

            $student->is_active = false;

            $student->disabled_reason =
                trim($request->reason);

            $student->disabled_at = now();

            $student->save();

           

            $student->tokens()->delete();

       

            ReactivationRequest::where(
                'user_id',
                $student->id
            )
                ->where('status', 'pending')
                ->update([
                    'status' => 'rejected',
                    'reviewed_at' => now(),
                ]);
        });

        return response()->json([
            'success' => true,

            'message' =>
                'Student account disabled successfully.',

            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'is_active' => false,
                'disabled_reason' =>
                    $student->disabled_reason,
                'disabled_at' =>
                    $student->disabled_at,
            ],
        ]);
    }


 

    public function approveReactivation($id)
    {
        $reactivationRequest =
            ReactivationRequest::with('user')
                ->findOrFail($id);

        if ($reactivationRequest->status !== 'pending') {
            return response()->json([
                'message' =>
                    'This reactivation request has already been reviewed.',
            ], 422);
        }

        $student = $reactivationRequest->user;

        if (
            !$student ||
            $student->role !== 'student'
        ) {
            return response()->json([
                'message' =>
                    'Student account could not be found.',
            ], 404);
        }

        DB::transaction(
            function () use (
                $student,
                $reactivationRequest
            ) {


                $student->is_active = true;
                $student->disabled_reason = null;
                $student->disabled_at = null;

                $student->save();


                $reactivationRequest->status =
                    'approved';

                $reactivationRequest->reviewed_at =
                    now();

                $reactivationRequest->save();
            }
        );

        return response()->json([
            'success' => true,

            'message' =>
                'Reactivation request approved. Student account is now active.',

            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'is_active' => true,
                'disabled_reason' => null,
                'disabled_at' => null,
            ],

            'request_id' =>
                $reactivationRequest->id,
        ]);
    }




    public function rejectReactivation($id)
    {
        $reactivationRequest =
            ReactivationRequest::with('user')
                ->findOrFail($id);

        if ($reactivationRequest->status !== 'pending') {
            return response()->json([
                'message' =>
                    'This reactivation request has already been reviewed.',
            ], 422);
        }

        $student = $reactivationRequest->user;

        if (
            !$student ||
            $student->role !== 'student'
        ) {
            return response()->json([
                'message' =>
                    'Student account could not be found.',
            ], 404);
        }


        $reactivationRequest->status = 'rejected';
        $reactivationRequest->reviewed_at = now();

        $reactivationRequest->save();

        return response()->json([
            'success' => true,

            'message' =>
                'Reactivation request rejected. Student account remains disabled.',

            'request_id' =>
                $reactivationRequest->id,
        ]);
    }





public function resetPassword($id)
{
    $student = User::where('role', 'student')
        ->findOrFail($id);

    $temporaryPassword =
        'Cc@' . Str::random(8) . random_int(10, 99);

    

    try {
        Mail::raw(
            "Hello {$student->name},\n\n" .
            "Your CampusCoin password has been reset by an administrator.\n\n" .
            "Temporary Password: {$temporaryPassword}\n\n" .
            "Please use this temporary password to log in to your CampusCoin account.\n\n" .
            "For security, do not share this password with anyone.\n\n" .
            "Regards,\nCampusCoin Team",
            function ($message) use ($student) {
                $message
                    ->to($student->email)
                    ->subject('CampusCoin - Your Password Has Been Reset');
            }
        );
    } catch (\Throwable $e) {

        report($e);

        return response()->json([
            'success' => false,
            'message' =>
                'Password was not reset because the email could not be sent. Please try again.',
        ], 500);
    }

    

    try {
        DB::transaction(function () use (
            $student,
            $temporaryPassword
        ) {
            $student->password =
                Hash::make($temporaryPassword);

            $student->save();

           
            $student->tokens()->delete();
        });
    } catch (\Throwable $e) {

        report($e);

        return response()->json([
            'success' => false,
            'message' =>
                'The email was sent, but the password could not be updated. Please reset the password again.',
        ], 500);
    }

    return response()->json([
        'success' => true,

        'message' =>
            'Student password reset successfully. The temporary password has been sent to the student email.',

        'student' => [
            'id' => $student->id,
            'name' => $student->name,
            'email' => $student->email,
        ],
    ]);

}

}