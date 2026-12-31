<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Transaction;
use App\Models\Category;
use Carbon\Carbon;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    public function index(Request $request)
    {
        $startOfMonth = Carbon::now()
            ->startOfMonth()
            ->toDateString();

        $endOfMonth = Carbon::now()
            ->endOfMonth()
            ->toDateString();

    

        $totalStudents = User::where(
            'role',
            'student'
        )->count();

       

        $transactionStats = Transaction::selectRaw("
            COUNT(*) as total_transactions,
            COALESCE(
                SUM(
                    CASE
                        WHEN type = 'income'
                        THEN amount
                        ELSE 0
                    END
                ),
                0
            ) as total_income,
            COALESCE(
                SUM(
                    CASE
                        WHEN type = 'expense'
                        THEN amount
                        ELSE 0
                    END
                ),
                0
            ) as total_expenses
        ")->first();

       

        $monthlyTransactions = Transaction::whereBetween(
            'transaction_date',
            [$startOfMonth, $endOfMonth]
        )->count();

       

        $totalCategories = Category::count();

        $defaultCategories = Category::whereNull(
            'user_id'
        )->count();

    

        $recentTransactions = Transaction::with([
                'user:id,name,email',
                'category:id,name'
            ])
            ->latest('transaction_date')
            ->latest('id')
            ->limit(5)
            ->get([
                'id',
                'user_id',
                'category_id',
                'amount',
                'type',
                'description',
                'transaction_date'
            ]);


        return response()->json([
            'success' => true,

            'dashboard' => [
                'total_students' =>
                    $totalStudents,

                'total_transactions' =>
                    (int) $transactionStats
                        ->total_transactions,

                'total_income' =>
                    (float) $transactionStats
                        ->total_income,

                'total_expenses' =>
                    (float) $transactionStats
                        ->total_expenses,

                'monthly_transactions' =>
                    $monthlyTransactions,

                'total_categories' =>
                    $totalCategories,

                'default_categories' =>
                    $defaultCategories,

                'recent_transactions' =>
                    $recentTransactions,
            ]
        ]);
    }
}