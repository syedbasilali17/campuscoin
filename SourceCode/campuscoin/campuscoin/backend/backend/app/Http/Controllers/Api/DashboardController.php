<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $startOfMonth = Carbon::now()->startOfMonth()->toDateString();
        $endOfMonth = Carbon::now()->endOfMonth()->toDateString();

       
        $totalIncome = Transaction::where('user_id', $user->id)
            ->where('type', 'income')
            ->whereBetween('transaction_date', [
                $startOfMonth,
                $endOfMonth
            ])
            ->sum('amount');

        
        $totalExpenses = Transaction::where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereBetween('transaction_date', [
                $startOfMonth,
                $endOfMonth
            ])
            ->sum('amount');

        $balance = $totalIncome - $totalExpenses;

       
        $topCategory = Transaction::select(
                'categories.name',
                DB::raw('SUM(transactions.amount) as total')
            )
            ->join(
                'categories',
                'transactions.category_id',
                '=',
                'categories.id'
            )
            ->where(
                'transactions.user_id',
                $user->id
            )
            ->where(
                'transactions.type',
                'expense'
            )
            ->whereBetween(
                'transactions.transaction_date',
                [$startOfMonth, $endOfMonth]
            )
            ->groupBy(
                'categories.id',
                'categories.name'
            )
            ->orderByDesc('total')
            ->first();

      
        $recentTransactions = Transaction::with('category')
            ->where('user_id', $user->id)
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,

            'dashboard' => [
                'total_income' => (float) $totalIncome,
                'total_expenses' => (float) $totalExpenses,
                'balance' => (float) $balance,

                'top_category' => $topCategory
                    ? [
                        'name' => $topCategory->name,
                        'amount' => (float) $topCategory->total
                    ]
                    : null,

                'recent_transactions' =>
                    $recentTransactions
            ]
        ]);
    }
}