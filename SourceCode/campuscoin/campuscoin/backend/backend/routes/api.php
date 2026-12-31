<?php



use Illuminate\Support\Facades\Route;

use Illuminate\Support\Facades\Http;



use App\Http\Controllers\Api\AuthController;

use App\Http\Controllers\Api\CategoryController;

use App\Http\Controllers\Api\TransactionController;

use App\Http\Controllers\Api\DashboardController;

use App\Http\Controllers\Api\BudgetController;

use App\Http\Controllers\Api\ReportController;

use App\Http\Controllers\Api\InsightController;

use App\Http\Controllers\Api\AdminDashboardController;

use App\Http\Controllers\Api\AdminUserController;

use App\Http\Controllers\Api\ReactivationRequestController;

use App\Http\Controllers\Api\AdminCategoryController;

use App\Http\Controllers\Api\AdminAnnouncementController;

use App\Http\Controllers\Api\AnnouncementController;

use App\Http\Controllers\Api\AdminStatisticsController;

use App\Http\Controllers\Api\SavingTipController;

use App\Http\Controllers\Api\ForecastController;

use App\Http\Controllers\Api\ContactMessageController;







Route::get('/test-gemini', function () {



    $response = Http::timeout(20)->post(

        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key='

        . env('GEMINI_API_KEY'),

        [

            'contents' => [

                [

                    'parts' => [

                        [

                            'text' => 'Reply with exactly: CampusCoin AI connected successfully'

                        ]

                    ]

                ]

            ]

        ]

    );



    if ($response->failed()) {

        return response()->json([

            'success' => false,

            'status' => $response->status(),

            'error' => $response->json()

        ], $response->status());

    }



    return response()->json([

        'success' => true,

        'reply' => data_get(

            $response->json(),

            'candidates.0.content.parts.0.text'

        )

    ]);

});









Route::get('/test', function () {



    return response()->json([

        'success' => true,

        'message' => 'CampusCoin API is working successfully',

    ]);



});









Route::post(

    '/register',

    [AuthController::class, 'register']

);



Route::post(

    '/login',

    [AuthController::class, 'login']

);






Route::post(

    '/forgot-password',

    [AuthController::class, 'forgotPassword']

);



Route::post(

    '/reset-password',

    [AuthController::class, 'resetPassword']

);







Route::post(

    '/student/reactivation-request',

    [ReactivationRequestController::class, 'store']

);






Route::post('/contact', [ContactMessageController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {

Route::get('/forecast/next-month', [ForecastController::class, 'nextMonth']);

    Route::get(

        '/me',

        [AuthController::class, 'me']

    );



    Route::post(

        '/logout',

        [AuthController::class, 'logout']

    );



});








Route::middleware([

    'auth:sanctum',

    'student',

])->group(function () {




    Route::put(

        '/profile',

        [AuthController::class, 'updateProfile']

    );



    Route::get(

        '/categories',

        [CategoryController::class, 'index']

    );



    Route::post(

        '/categories',

        [CategoryController::class, 'store']

    );



    Route::put(

        '/categories/{id}',

        [CategoryController::class, 'update']

    );



    Route::delete(

        '/categories/{id}',

        [CategoryController::class, 'destroy']

    );



    Route::get('/insights/bookmarked', [InsightController::class, 'bookmarked']);
Route::get(
    '/transactions/recent-activities',
    [TransactionController::class, 'recentActivities']
);

Route::post(
    '/transactions/{id}/view',
    [TransactionController::class, 'markViewed']
);


    Route::get(

        '/transactions',

        [TransactionController::class, 'index']

    );



    Route::post(

        '/transactions',

        [TransactionController::class, 'store']

    );



    Route::post(

        '/transactions/suggest-category',

        [TransactionController::class, 'suggestCategory']

    );



    Route::post(

        '/transactions/import-csv',

        [TransactionController::class, 'importCsv']

    );



    Route::put(

        '/transactions/{id}',

        [TransactionController::class, 'update']

    );



    Route::delete(

        '/transactions/{id}',

        [TransactionController::class, 'destroy']

    );




    Route::get(

        '/dashboard',

        [DashboardController::class, 'index']

    );





    Route::get(

        '/budgets',

        [BudgetController::class, 'index']

    );



    Route::post(

        '/budgets',

        [BudgetController::class, 'store']

    );



    Route::put(

        '/budgets/{id}',

        [BudgetController::class, 'update']

    );



    Route::delete(

        '/budgets/{id}',

        [BudgetController::class, 'destroy']

    );






    Route::get(

        '/reports',

        [ReportController::class, 'index']

    );




    Route::get(

        '/insights',

        [InsightController::class, 'index']

    );



    Route::patch(

        '/insights/{id}/bookmark',

        [InsightController::class, 'toggleBookmark']

    );





    Route::get(

        '/saving-tips',

        [SavingTipController::class, 'index']

    );



    Route::patch(

        '/saving-tips/{id}/pin',

        [SavingTipController::class, 'togglePin']

    );



    Route::patch(

        '/saving-tips/{id}/dismiss',

        [SavingTipController::class, 'dismiss']

    );





    Route::get(

        '/student/announcements',

        [AnnouncementController::class, 'index']

    );



});





Route::middleware([

    'auth:sanctum',

    'admin',

])

    ->prefix('admin')

    ->group(function () {




        Route::get(

            '/dashboard',

            [AdminDashboardController::class, 'index']

        );


        Route::get('/contact-messages', [ContactMessageController::class, 'index']);
Route::get('/contact-messages/{id}', [ContactMessageController::class, 'show']);
Route::post('/contact-messages/{id}/reply', [ContactMessageController::class, 'reply']);




        Route::get(

            '/users',

            [AdminUserController::class, 'index']

        );



        Route::put(

            '/users/{id}/status',

            [AdminUserController::class, 'updateStatus']

        );



        Route::post(

            '/users/{id}/reset-password',

            [AdminUserController::class, 'resetPassword']

        );



        Route::put(

            '/reactivation-requests/{id}/approve',

            [AdminUserController::class, 'approveReactivation']

        );



        Route::put(

            '/reactivation-requests/{id}/reject',

            [AdminUserController::class, 'rejectReactivation']

        );




        Route::get(

            '/categories',

            [AdminCategoryController::class, 'index']

        );



        Route::post(

            '/categories',

            [AdminCategoryController::class, 'store']

        );



        Route::put(

            '/categories/{id}',

            [AdminCategoryController::class, 'update']

        );



        Route::delete(

            '/categories/{id}',

            [AdminCategoryController::class, 'destroy']

        );



        Route::get(

            '/announcements',

            [AdminAnnouncementController::class, 'index']

        );



        Route::post(

            '/announcements',

            [AdminAnnouncementController::class, 'store']

        );



        Route::put(

            '/announcements/{id}',

            [AdminAnnouncementController::class, 'update']

        );



        Route::put(

            '/announcements/{id}/status',

            [AdminAnnouncementController::class, 'updateStatus']

        );



        Route::delete(

            '/announcements/{id}',

            [AdminAnnouncementController::class, 'destroy']

        );



        Route::get(

            '/statistics',

            [AdminStatisticsController::class, 'index']

        );


        


    });