<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ForecastController extends Controller
{
   
    public function nextMonth(Request $request)
    {
        $user = $request->user();

       
        $transactions = Transaction::where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereDate('transaction_date', '<=', now()->toDateString())
            ->with('category:id,name')
            ->orderBy('transaction_date')
            ->get();

        if ($transactions->isEmpty()) {
            return response()->json([
                'success' => true,
                'has_enough_data' => false,
                'message' => 'Add some expense transactions to generate a spending forecast.',
                'forecast' => null,
            ]);
        }

     

        $monthlyTotals = [];

        foreach ($transactions as $transaction) {
            $monthKey = Carbon::parse($transaction->transaction_date)
                ->format('Y-m');

            if (!isset($monthlyTotals[$monthKey])) {
                $monthlyTotals[$monthKey] = 0;
            }

            $monthlyTotals[$monthKey] += (float) $transaction->amount;
        }

        ksort($monthlyTotals);

       
        $recentMonths = array_slice(
            $monthlyTotals,
            -3,
            3,
            true
        );

        $monthCount = count($recentMonths);

        $averageMonthlySpending = $monthCount > 0
            ? array_sum($recentMonths) / $monthCount
            : 0;

    

        $forecastAmount = $averageMonthlySpending;
        $trendPercentage = 0;
        $trend = 'stable';

        $monthlyValues = array_values($recentMonths);

        if ($monthCount >= 2) {
            $previousMonth = $monthlyValues[$monthCount - 2];
            $latestMonth = $monthlyValues[$monthCount - 1];

            if ($previousMonth > 0) {
                $trendPercentage =
                    (($latestMonth - $previousMonth) / $previousMonth) * 100;

                $controlledTrend = max(
                    -30,
                    min(30, $trendPercentage)
                );

                $forecastAmount =
                    $averageMonthlySpending *
                    (1 + (($controlledTrend * 0.25) / 100));

                if ($trendPercentage > 5) {
                    $trend = 'increasing';
                } elseif ($trendPercentage < -5) {
                    $trend = 'decreasing';
                }
            }
        }

        $forecastAmount = max(0, $forecastAmount);

       
        $categoryTotals = [];

        foreach ($transactions as $transaction) {
            $categoryName = $transaction->category?->name ?? 'Other';

            if (!isset($categoryTotals[$categoryName])) {
                $categoryTotals[$categoryName] = 0;
            }

            $categoryTotals[$categoryName] += (float) $transaction->amount;
        }

        $totalHistoricalExpense = array_sum($categoryTotals);

        $categoryForecast = [];

        if ($totalHistoricalExpense > 0) {
            foreach ($categoryTotals as $category => $total) {
                $share = $total / $totalHistoricalExpense;

                $categoryForecast[] = [
                    'category' => $category,
                    'estimated_amount' => round(
                        $forecastAmount * $share,
                        2
                    ),
                    'share_percentage' => round(
                        $share * 100,
                        1
                    ),
                ];
            }

            usort(
                $categoryForecast,
                fn ($a, $b) =>
                    $b['estimated_amount']
                    <=>
                    $a['estimated_amount']
            );
        }

     

        $nextMonth = now()->copy()->addMonth();


        if ($monthCount >= 3) {
            $confidence = 'high';
        } elseif ($monthCount === 2) {
            $confidence = 'medium';
        } else {
            $confidence = 'low';
        }

      
        if ($trend === 'increasing') {
            $message =
                'Your recent spending trend is increasing. The forecast reflects this pattern.';
        } elseif ($trend === 'decreasing') {
            $message =
                'Your recent spending trend is decreasing. The forecast reflects this pattern.';
        } else {
            $message =
                'Your recent spending is relatively stable.';
        }

        return response()->json([
            'success' => true,

            'has_enough_data' => true,

            'forecast' => [
                'month' => $nextMonth->format('F'),
                'year' => (int) $nextMonth->format('Y'),

                'estimated_spending' => round(
                    $forecastAmount,
                    2
                ),

                'average_monthly_spending' => round(
                    $averageMonthlySpending,
                    2
                ),

                'trend' => $trend,

                'trend_percentage' => round(
                    $trendPercentage,
                    1
                ),

                'confidence' => $confidence,

                'months_analyzed' => $monthCount,

                'category_forecast' => $categoryForecast,

                'message' => $message,
            ],

            'historical_months' => collect($recentMonths)
                ->map(function ($amount, $month) {
                    return [
                        'month' => $month,
                        'amount' => round($amount, 2),
                    ];
                })
                ->values(),
        ]);
    }
}