<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Transaction;
use App\Models\Category;
use Illuminate\Support\Facades\DB;

class AdminStatisticsController extends Controller
{
    public function index()
    {
        $now = now();


        $studentStats = User::where('role', 'student')
            ->selectRaw('COUNT(*) as total_students')
            ->selectRaw(
                'SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_students'
            )
            ->selectRaw(
                'SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as disabled_students'
            )
            ->first();



        $transactionStats = Transaction::selectRaw(
                'COUNT(*) as total_transactions'
            )
            ->selectRaw(
                "COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income"
            )
            ->selectRaw(
                "COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses"
            )
            ->first();


        $currentMonthTransactions = Transaction::whereYear(
                'transaction_date',
                $now->year
            )
            ->whereMonth(
                'transaction_date',
                $now->month
            )
            ->count();

    

        $categoryStats = Category::selectRaw(
                'COUNT(*) as total_categories'
            )
            ->selectRaw(
                'SUM(CASE WHEN user_id IS NULL THEN 1 ELSE 0 END) as default_categories'
            )
            ->selectRaw(
                'SUM(CASE WHEN user_id IS NOT NULL THEN 1 ELSE 0 END) as personal_categories'
            )
            ->first();

    

        $topCategories = Transaction::query()
            ->join(
                'categories',
                'transactions.category_id',
                '=',
                'categories.id'
            )
            ->where(
                'transactions.type',
                'expense'
            )
            ->select(
                'categories.id',
                'categories.name'
            )
            ->selectRaw(
                'SUM(transactions.amount) as total_amount'
            )
            ->selectRaw(
                'COUNT(transactions.id) as transaction_count'
            )
            ->groupBy(
                'categories.id',
                'categories.name'
            )
            ->orderByDesc('total_amount')
            ->limit(5)
            ->get();


        $sixMonthsAgo = now()
            ->startOfMonth()
            ->subMonths(5);

        $monthlyRaw = Transaction::query()
            ->where(
                'transaction_date',
                '>=',
                $sixMonthsAgo->toDateString()
            )
            ->selectRaw(
                'YEAR(transaction_date) as year'
            )
            ->selectRaw(
                'MONTH(transaction_date) as month'
            )
            ->selectRaw(
                'COUNT(*) as transaction_count'
            )
            ->selectRaw(
                "COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income"
            )
            ->selectRaw(
                "COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expenses"
            )
            ->groupByRaw(
                'YEAR(transaction_date), MONTH(transaction_date)'
            )
            ->get()
            ->keyBy(function ($item) {
                return $item->year . '-' . $item->month;
            });

        $monthlyActivity = collect();

        for ($i = 5; $i >= 0; $i--) {
            $date = now()
                ->startOfMonth()
                ->subMonths($i);

            $key =
                $date->year .
                '-' .
                $date->month;

            $record = $monthlyRaw->get($key);

            $monthlyActivity->push([
                'month' => $date->format('M'),
                'year' => $date->year,

                'transaction_count' =>
                    (int) (
                        $record->transaction_count
                        ?? 0
                    ),

                'income' =>
                    (float) (
                        $record->income
                        ?? 0
                    ),

                'expenses' =>
                    (float) (
                        $record->expenses
                        ?? 0
                    ),
            ]);
        }


        $recentTransactions = Transaction::with([
                'user:id,name,email',
                'category:id,name'
            ])
            ->latest('created_at')
            ->limit(5)
            ->get([
                'id',
                'user_id',
                'category_id',
                'amount',
                'type',
                'transaction_date',
                'created_at'
            ]);

      

        return response()->json([
            'success' => true,

            'statistics' => [

                'students' => [
                    'total' =>
                        (int) (
                            $studentStats->total_students
                            ?? 0
                        ),

                    'active' =>
                        (int) (
                            $studentStats->active_students
                            ?? 0
                        ),

                    'disabled' =>
                        (int) (
                            $studentStats->disabled_students
                            ?? 0
                        ),
                ],

                'transactions' => [
                    'total' =>
                        (int) (
                            $transactionStats->total_transactions
                            ?? 0
                        ),

                    'current_month' =>
                        $currentMonthTransactions,

                    'total_income' =>
                        (float) (
                            $transactionStats->total_income
                            ?? 0
                        ),

                    'total_expenses' =>
                        (float) (
                            $transactionStats->total_expenses
                            ?? 0
                        ),
                ],

                'categories' => [
                    'total' =>
                        (int) (
                            $categoryStats->total_categories
                            ?? 0
                        ),

                    'default' =>
                        (int) (
                            $categoryStats->default_categories
                            ?? 0
                        ),

                    'personal' =>
                        (int) (
                            $categoryStats->personal_categories
                            ?? 0
                        ),
                ],

                'top_categories' =>
                    $topCategories,

                'monthly_activity' =>
                    $monthlyActivity,

                'recent_transactions' =>
                    $recentTransactions,
            ],
        ]);
    }
}