<?php



namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;

use App\Models\User;

use Illuminate\Http\Request;

use Illuminate\Support\Facades\Hash;

use Illuminate\Support\Facades\DB;

use Illuminate\Support\Facades\Mail;

use Illuminate\Support\Carbon;

use Illuminate\Validation\ValidationException;



class AuthController extends Controller

{





    public function register(Request $request)

    {

        $validated = $request->validate([

            'name' => ['required', 'string', 'max:100'],

            'email' => ['required', 'email', 'max:255', 'unique:users,email'],

            'password' => ['required', 'string', 'min:8', 'confirmed'],

        ]);



        $user = User::create([

            'name' => $validated['name'],

            'email' => strtolower($validated['email']),

            'password' => $validated['password'],

            'role' => 'student',

        ]);



        $token = $user

            ->createToken('campuscoin-student')

            ->plainTextToken;



        return response()->json([

            'message' => 'Account created successfully.',

            'token' => $token,

            'user' => $user,

        ], 201);

    }





 
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', strtolower($validated['email']))->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        if ($user->role === 'student' && !$user->is_active) {
            $user->tokens()->delete();

            return response()->json([
                'message' => 'Your account has been disabled.',
                'account_disabled' => true,
                'disabled_reason' => $user->disabled_reason
                    ?? 'Your account has been disabled by the administrator.',
                'disabled_at' => $user->disabled_at,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ],
            ], 403);
        }

        if (!in_array($user->role, ['student', 'admin'], true)) {
            return response()->json([
                'message' => 'This account is not allowed to log in.',
            ], 403);
        }

        $user->tokens()->delete();

        $tokenName = $user->role === 'admin'
            ? 'campuscoin-admin'
            : 'campuscoin-student';

        $token = $user->createToken($tokenName)->plainTextToken;

        return response()->json([
            'message' => 'Login successful.',
            'token' => $token,
            'user' => $user,
        ]);
    }






    public function forgotPassword(Request $request)

    {

        $validated = $request->validate([

            'email' => [

                'required',

                'email'

            ],

        ]);



        $email = strtolower(

            $validated['email']

        );



        $user = User::where(

            'email',

            $email

        )->first();




        if (!$user) {

            return response()->json([

                'message' =>

                    'If this email is registered, a password reset code has been sent.'

            ]);

        }



    

        DB::table('password_reset_tokens')

            ->where('email', $email)

            ->delete();



        

        $resetCode = (string) random_int(

            100000,

            999999

        );



       
        DB::table('password_reset_tokens')

            ->insert([

                'email' => $email,



                'token' =>

                    Hash::make($resetCode),



                'created_at' =>

                    Carbon::now(),

            ]);



        try {



            Mail::raw(

                "Hello {$user->name},\n\n" .

                "We received a request to reset your CampusCoin password.\n\n" .

                "Your password reset code is:\n\n" .

                "{$resetCode}\n\n" .

                "This code will expire in 15 minutes.\n\n" .

                "If you did not request a password reset, you can ignore this email.\n\n" .

                "CampusCoin Team",



                function ($message) use ($email) {



                    $message

                        ->to($email)

                        ->subject(

                            'CampusCoin Password Reset Code'

                        );

                }

            );



      } catch (\Throwable $e) {



    DB::table('password_reset_tokens')

        ->where('email', $email)

        ->delete();



    report($e);



    return response()->json([

        'message' =>

            'We could not send the reset email. Please try again.'

    ], 500);

}


        return response()->json([

            'message' =>

                'If this email is registered, a password reset code has been sent.'

        ]);

    }







    public function resetPassword(Request $request)

    {

        $validated = $request->validate([

            'email' => [

                'required',

                'email',

            ],



            'reset_code' => [

                'required',

                'digits:6',

            ],



            'password' => [

                'required',

                'string',

                'min:8',

                'confirmed',

            ],

        ]);



        $email = strtolower(

            $validated['email']

        );



        $user = User::where(

            'email',

            $email

        )->first();



        if (!$user) {

            return response()->json([

                'message' =>

                    'Invalid or expired password reset request.'

            ], 422);

        }



        $resetRecord = DB::table(

            'password_reset_tokens'

        )

            ->where('email', $email)

            ->first();



        if (!$resetRecord) {

            return response()->json([

                'message' =>

                    'Invalid or expired password reset request.'

            ], 422);

        }





       



        if (

            !$resetRecord->created_at ||

            Carbon::parse(

                $resetRecord->created_at

            )->lt(

                Carbon::now()->subMinutes(15)

            )

        ) {



            DB::table('password_reset_tokens')

                ->where('email', $email)

                ->delete();



            return response()->json([

                'message' =>

                    'Reset code has expired. Please request a new code.'

            ], 422);

        }







        if (

            !Hash::check(

                $validated['reset_code'],

                $resetRecord->token

            )

        ) {

            return response()->json([

                'message' =>

                    'Invalid reset code.'

            ], 422);

        }








        $user->password = Hash::make(

            $validated['password']

        );



        $user->save();







        DB::table('password_reset_tokens')

            ->where('email', $email)

            ->delete();





       



        $user->tokens()->delete();





        return response()->json([

            'message' =>

                'Password reset successfully. You can now log in with your new password.'

        ]);

    }








    public function me(Request $request)

    {

        return response()->json([

            'user' => $request->user()

        ]);

    }





   public function updateProfile(Request $request)

{

    $user = $request->user();



    $validated = $request->validate([

        'name' => [

            'required',

            'string',

            'max:100',

        ],



        'email' => [

            'required',

            'email',

            'max:255',

            'unique:users,email,' . $user->id,

        ],



        'academic_year' => [

            'nullable',

            'string',

            'max:50',

        ],



        'monthly_allowance' => [

            'nullable',

            'numeric',

            'min:0',

            'max:9999999999.99',

        ],



        'savings_goal' => [

            'nullable',

            'numeric',

            'min:0',

            'max:9999999999.99',

        ],

    ]);



    $user->update([

        'name' => $validated['name'],



        'email' => strtolower(

            $validated['email']

        ),



        'academic_year' =>

            $validated['academic_year'] ?? null,



        'monthly_allowance' =>

            $validated['monthly_allowance'] ?? null,



        'savings_goal' =>

            $validated['savings_goal'] ?? null,

    ]);



    return response()->json([

        'message' => 'Profile updated successfully.',

        'user' => $user->fresh(),

    ]);

}





    public function logout(Request $request)

    {

        $request

            ->user()

            ->currentAccessToken()

            ->delete();



        return response()->json([

            'message' =>

                'Logged out successfully.'

        ]);

    }

}