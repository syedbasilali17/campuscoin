<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Carbon\Carbon;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $month = (int) $request->query(
            'month',
            Carbon::now()->month
        );

        $year = (int) $request->query(
            'year',
            Carbon::now()->year
        );

        $budgets = Budget::with('category')
            ->where('user_id', $user->id)
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        $budgets = $budgets->map(function ($budget) use ($user) {

            $spent = Transaction::where(
                    'user_id',
                    $user->id
                )
                ->where(
                    'category_id',
                    $budget->category_id
                )
                ->where('type', 'expense')
                ->whereMonth(
                    'transaction_date',
                    $budget->month
                )
                ->whereYear(
                    'transaction_date',
                    $budget->year
                )
                ->sum('amount');

            $amount = (float) $budget->amount;
            $spent = (float) $spent;

            $remaining = $amount - $spent;

            $percentage = $amount > 0
                ? ($spent / $amount) * 100
                : 0;

            if ($percentage >= 100) {
                $status = 'exceeded';
            } elseif ($percentage >= 80) {
                $status = 'near_limit';
            } else {
                $status = 'safe';
            }

            return [
                'id' => $budget->id,

                'category' => [
                    'id' => $budget->category->id,
                    'name' => $budget->category->name,
                ],

                'amount' => $amount,
                'spent' => $spent,

                'remaining' => $remaining,

                'percentage' => round(
                    $percentage,
                    2
                ),

                'status' => $status,

                'month' => $budget->month,
                'year' => $budget->year,
            ];
        });

        return response()->json([
            'success' => true,
            'budgets' => $budgets
        ]);
    }


    
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'category_id' =>
                'required|exists:categories,id',

            'amount' =>
                'required|numeric|min:0.01',

            'month' =>
                'required|integer|between:1,12',

            'year' =>
                'required|integer|min:2020|max:2100',
        ]);

        $category = Category::findOrFail(
            $validated['category_id']
        );

        
        if (
            $category->user_id !== null &&
            (int) $category->user_id !== (int) $user->id
        ) {
            return response()->json([
                'success' => false,
                'message' =>
                    'You cannot use this category.'
            ], 403);
        }

        
        if ($category->type !== 'expense') {
            return response()->json([
                'success' => false,
                'message' =>
                    'Budget can only be created for expense categories.'
            ], 422);
        }

        $exists = Budget::where(
                'user_id',
                $user->id
            )
            ->where(
                'category_id',
                $category->id
            )
            ->where(
                'month',
                $validated['month']
            )
            ->where(
                'year',
                $validated['year']
            )
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' =>
                    'Budget already exists for this category and month.'
            ], 422);
        }

        $budget = Budget::create([
            'user_id' => $user->id,
            'category_id' =>
                $validated['category_id'],
            'amount' => $validated['amount'],
            'month' => $validated['month'],
            'year' => $validated['year'],
        ]);

        $budget->load('category');

        return response()->json([
            'success' => true,
            'message' =>
                'Budget created successfully.',
            'budget' => $budget
        ], 201);
    }


    
    public function update(Request $request, $id)
    {
        $user = $request->user();

        $budget = Budget::findOrFail($id);

        if (
            (int) $budget->user_id !==
            (int) $user->id
        ) {
            return response()->json([
                'success' => false,
                'message' =>
                    'You cannot edit this budget.'
            ], 403);
        }

        $validated = $request->validate([
            'amount' =>
                'required|numeric|min:0.01',
        ]);

        $budget->update([
            'amount' => $validated['amount']
        ]);

        return response()->json([
            'success' => true,
            'message' =>
                'Budget updated successfully.',
            'budget' => $budget
        ]);
    }


    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        $budget = Budget::findOrFail($id);

        if (
            (int) $budget->user_id !==
            (int) $user->id
        ) {
            return response()->json([
                'success' => false,
                'message' =>
                    'You cannot delete this budget.'
            ], 403);
        }

        $budget->delete();

        return response()->json([
            'success' => true,
            'message' =>
                'Budget deleted successfully.'
        ]);
    }
}