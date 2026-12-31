<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\SavingTip;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SavingTipController extends Controller
{
   

    public function index(Request $request)
    {
        $user = $request->user();

        $now = Carbon::now();

        $currentMonth = $now->month;
        $currentYear = $now->year;

        $previous = $now->copy()->subMonth();

       

        $currentExpenses = Transaction::query()
            ->select(
                'category_id',
                DB::raw('SUM(amount) as total')
            )
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereMonth(
                'transaction_date',
                $currentMonth
            )
            ->whereYear(
                'transaction_date',
                $currentYear
            )
            ->groupBy('category_id')
            ->with('category:id,name')
            ->get();

     

        $previousExpenses = Transaction::query()
            ->select(
                'category_id',
                DB::raw('SUM(amount) as total')
            )
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereMonth(
                'transaction_date',
                $previous->month
            )
            ->whereYear(
                'transaction_date',
                $previous->year
            )
            ->groupBy('category_id')
            ->pluck('total', 'category_id');


        $budgets = Budget::where(
            'user_id',
            $user->id
        )
            ->where('month', $currentMonth)
            ->where('year', $currentYear)
            ->get()
            ->keyBy('category_id');

       

        foreach ($currentExpenses as $expense) {

            $categoryId = $expense->category_id;

            $categoryName =
                $expense->category?->name ??
                'this category';

            $currentAmount =
                (float) $expense->total;

            $previousAmount =
                (float) (
                    $previousExpenses[$categoryId]
                    ?? 0
                );

            

            if ($budgets->has($categoryId)) {

                $budgetAmount =
                    (float) $budgets[
                        $categoryId
                    ]->amount;

                if ($budgetAmount > 0) {

                    $percentage =
                        ($currentAmount /
                            $budgetAmount) * 100;

                 
                    if ($percentage >= 100) {

                        $this->saveTip(
                            $user->id,
                            $categoryId,
                            'Budget exceeded',
                            "You have exceeded your {$categoryName} budget. Consider reducing spending in this category for the rest of the month.",
                            'budget_exceeded',
                            3
                        );

                    
                    } elseif ($percentage >= 80) {

                        $this->saveTip(
                            $user->id,
                            $categoryId,
                            'Budget almost reached',
                            "You have used " .
                            round($percentage) .
                            "% of your {$categoryName} budget. Try to limit further spending this month.",
                            'budget_near_limit',
                            2
                        );
                    }
                }
            }

            if ($previousAmount > 0) {

                $increase =
                    (($currentAmount -
                        $previousAmount) /
                        $previousAmount) * 100;

            
                if ($increase >= 20) {

                    $this->saveTip(
                        $user->id,
                        $categoryId,
                        'Spending increased',
                        "Your {$categoryName} spending is " .
                        round($increase) .
                        "% higher than last month. Review this category to find possible savings.",
                        'spending_increase',
                        2
                    );
                }
            }
        }

       

        $income = Transaction::where(
            'user_id',
            $user->id
        )
            ->where('type', 'income')
            ->whereMonth(
                'transaction_date',
                $currentMonth
            )
            ->whereYear(
                'transaction_date',
                $currentYear
            )
            ->sum('amount');

        $expense = Transaction::where(
            'user_id',
            $user->id
        )
            ->where('type', 'expense')
            ->whereMonth(
                'transaction_date',
                $currentMonth
            )
            ->whereYear(
                'transaction_date',
                $currentYear
            )
            ->sum('amount');

        if ((float) $income > 0) {

            $saving =
                (float) $income -
                (float) $expense;

           

            if (
                (float) $expense >=
                ((float) $income * 0.90)
            ) {

                $this->saveTip(
                    $user->id,
                    null,
                    'Protect your monthly balance',
                    'Your expenses are close to your total monthly income. Consider reducing non-essential spending to maintain a positive balance.',
                    'low_savings',
                    3
                );

            } elseif ($saving > 0) {

                $savingPercentage =
                    ($saving /
                        (float) $income) * 100;

                if ($savingPercentage >= 20) {

                    $this->saveTip(
                        $user->id,
                        null,
                        'Strong saving progress',
                        'You are keeping a healthy portion of your monthly income unspent. Consider maintaining this spending pattern.',
                        'good_savings',
                        1
                    );
                }
            }
        }


        $tips = SavingTip::with(
            'category:id,name'
        )
            ->where('user_id', $user->id)
            ->where('is_dismissed', false)
            ->orderByDesc('is_pinned')
            ->orderByDesc('priority')
            ->orderByDesc('generated_at')
            ->get();

        return response()->json([
            'success' => true,
            'tips' => $tips
        ]);
    }

   

    public function togglePin(Request $request, $id)
    {
        $tip = SavingTip::where(
            'user_id',
            $request->user()->id
        )
            ->findOrFail($id);

        $tip->is_pinned =
            !$tip->is_pinned;

        $tip->save();

        return response()->json([
            'success' => true,

            'message' =>
                $tip->is_pinned
                    ? 'Tip pinned successfully.'
                    : 'Tip unpinned successfully.',

            'tip' => $tip
        ]);
    }

   

    public function dismiss(Request $request, $id)
    {
        $tip = SavingTip::where(
            'user_id',
            $request->user()->id
        )
            ->findOrFail($id);

        $tip->update([
            'is_dismissed' => true,
            'is_pinned' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' =>
                'Tip dismissed successfully.'
        ]);
    }

    

    private function saveTip(
        $userId,
        $categoryId,
        $title,
        $message,
        $tipType,
        $priority
    ) {
        SavingTip::updateOrCreate(
            [
                'user_id' => $userId,

                'category_id' =>
                    $categoryId,

                'tip_type' =>
                    $tipType,

                'is_dismissed' =>
                    false,
            ],
            [
                'title' => $title,

                'message' => $message,

                'priority' => $priority,

                'generated_at' =>
                    now(),
            ]
        );
    }
}