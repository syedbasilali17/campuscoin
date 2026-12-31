<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;

class AdminCategoryController extends Controller
{
 

    public function index()
    {
        $categories = Category::whereNull('user_id')
            ->where('is_default', true)
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'categories' => $categories,
            'total_categories' => $categories->count(),
            'income_categories' => $categories
                ->where('type', 'income')
                ->count(),
            'expense_categories' => $categories
                ->where('type', 'expense')
                ->count(),
        ]);
    }



    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
            ],
            'type' => [
                'required',
                'in:income,expense',
            ],
        ]);

        $name = trim($validated['name']);

       

        $exists = Category::whereNull('user_id')
            ->where('type', $validated['type'])
            ->whereRaw('LOWER(name) = ?', [
                strtolower($name)
            ])
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' =>
                    'This default category already exists.',
            ], 422);
        }

        $category = Category::create([
            'user_id' => null,
            'name' => $name,
            'type' => $validated['type'],
            'is_default' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' =>
                'Default category created successfully.',
            'category' => $category,
        ], 201);
    }



    public function update(Request $request, $id)
    {
        $category = Category::whereNull('user_id')
            ->where('is_default', true)
            ->findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
            ],
            'type' => [
                'required',
                'in:income,expense',
            ],
        ]);

        $name = trim($validated['name']);

      

        $exists = Category::whereNull('user_id')
            ->where('type', $validated['type'])
            ->whereRaw('LOWER(name) = ?', [
                strtolower($name)
            ])
            ->where('id', '!=', $category->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' =>
                    'This default category already exists.',
            ], 422);
        }

        $category->update([
            'name' => $name,
            'type' => $validated['type'],
            'is_default' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' =>
                'Default category updated successfully.',
            'category' => $category,
        ]);
    }


   

    public function destroy($id)
    {
        $category = Category::whereNull('user_id')
            ->where('is_default', true)
            ->findOrFail($id);

     

        $transactionCount = Transaction::where(
            'category_id',
            $category->id
        )->count();

        if ($transactionCount > 0) {
            return response()->json([
                'success' => false,
                'message' =>
                    "This category cannot be deleted because it is used by {$transactionCount} transaction(s).",
            ], 422);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' =>
                'Default category deleted successfully.',
        ]);
    }
}