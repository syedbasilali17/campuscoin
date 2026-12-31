<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'month' => 'nullable|integer|min:1|max:12',
            'year' => 'nullable|integer|min:2000|max:2100',
            'category_id' => 'nullable|integer|exists:categories,id',
            'type' => 'nullable|in:income,expense',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
        ]);

        $month = (int) $request->query(
            'month',
            Carbon::now()->month
        );

        $year = (int) $request->query(
            'year',
            Carbon::now()->year
        );

        $totalIncome = Transaction::where('user_id', $user->id)
            ->where('type', 'income')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->sum('amount');

        $totalExpenses = Transaction::where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->sum('amount');


        $categorySpending = Transaction::select(
                'categories.id',
                'categories.name',
                DB::raw('SUM(transactions.amount) as total')
            )
            ->join(
                'categories',
                'transactions.category_id',
                '=',
                'categories.id'
            )
            ->where('transactions.user_id', $user->id)
            ->where('transactions.type', 'expense')
            ->whereMonth('transactions.transaction_date', $month)
            ->whereYear('transactions.transaction_date', $year)
            ->groupBy(
                'categories.id',
                'categories.name'
            )
            ->orderByDesc('total')
            ->get()
            ->map(function ($item) {
                return [
                    'category_id' => $item->id,
                    'category_name' => $item->name,
                    'total' => (float) $item->total,
                ];
            });


        $sixMonthData = [];

        for ($i = 5; $i >= 0; $i--) {

            $date = Carbon::now()
                ->copy()
                ->subMonths($i);

            $income = Transaction::where('user_id', $user->id)
                ->where('type', 'income')
                ->whereMonth(
                    'transaction_date',
                    $date->month
                )
                ->whereYear(
                    'transaction_date',
                    $date->year
                )
                ->sum('amount');

            $expense = Transaction::where('user_id', $user->id)
                ->where('type', 'expense')
                ->whereMonth(
                    'transaction_date',
                    $date->month
                )
                ->whereYear(
                    'transaction_date',
                    $date->year
                )
                ->sum('amount');

            $sixMonthData[] = [
                'month' => $date->format('M'),
                'month_number' => $date->month,
                'year' => $date->year,
                'income' => (float) $income,
                'expense' => (float) $expense,
            ];
        }



        $dailySpending = Transaction::select(
                DB::raw(
                    'DATE(transaction_date) as date'
                ),
                DB::raw(
                    'SUM(amount) as total'
                )
            )
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->groupBy(
                DB::raw(
                    'DATE(transaction_date)'
                )
            )
            ->orderBy('date')
            ->get()
            ->map(function ($item) {
                return [
                    'date' => $item->date,
                    'total' => (float) $item->total,
                ];
            });



        $weeklySpending = Transaction::select(
                DB::raw(
                    'WEEK(transaction_date, 1) as week_number'
                ),
                DB::raw(
                    'SUM(amount) as total'
                )
            )
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereMonth('transaction_date', $month)
            ->whereYear('transaction_date', $year)
            ->groupBy(
                DB::raw(
                    'WEEK(transaction_date, 1)'
                )
            )
            ->orderBy('week_number')
            ->get()
            ->map(function ($item, $index) {
                return [
                    'week' => 'Week ' . ($index + 1),
                    'week_number' =>
                        (int) $item->week_number,
                    'total' =>
                        (float) $item->total,
                ];
            });



        $filteredQuery = Transaction::with('category')
            ->where('user_id', $user->id);


        if (
            !$request->filled('date_from') &&
            !$request->filled('date_to')
        ) {
            $filteredQuery
                ->whereMonth(
                    'transaction_date',
                    $month
                )
                ->whereYear(
                    'transaction_date',
                    $year
                );
        }

        if ($request->filled('category_id')) {
            $filteredQuery->where(
                'category_id',
                $request->category_id
            );
        }

        if ($request->filled('type')) {
            $filteredQuery->where(
                'type',
                $request->type
            );
        }

        if ($request->filled('date_from')) {
            $filteredQuery->whereDate(
                'transaction_date',
                '>=',
                $request->date_from
            );
        }

        if ($request->filled('date_to')) {
            $filteredQuery->whereDate(
                'transaction_date',
                '<=',
                $request->date_to
            );
        }

        $filteredTransactions = $filteredQuery
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();

        $filteredIncome = $filteredTransactions
            ->where('type', 'income')
            ->sum('amount');

        $filteredExpenses = $filteredTransactions
            ->where('type', 'expense')
            ->sum('amount');

       

        return response()->json([
            'success' => true,

            'report' => [

                'month' => $month,
                'year' => $year,

                'summary' => [
                    'total_income' =>
                        (float) $totalIncome,

                    'total_expenses' =>
                        (float) $totalExpenses,

                    'balance' =>
                        (float) $totalIncome -
                        (float) $totalExpenses,
                ],

                'category_spending' =>
                    $categorySpending,

                'six_months' =>
                    $sixMonthData,

                'daily_spending' =>
                    $dailySpending,

                'weekly_spending' =>
                    $weeklySpending,

               
                'filtered_summary' => [
                    'total_income' =>
                        (float) $filteredIncome,

                    'total_expenses' =>
                        (float) $filteredExpenses,

                    'balance' =>
                        (float) $filteredIncome -
                        (float) $filteredExpenses,

                    'total_records' =>
                        $filteredTransactions->count(),
                ],

                'filtered_transactions' =>
                    $filteredTransactions,
            ]
        ]);
    }
}