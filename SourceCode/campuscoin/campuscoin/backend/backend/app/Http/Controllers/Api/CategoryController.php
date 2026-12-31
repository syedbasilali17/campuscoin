<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    
    public function index(Request $request)
    {
        $user = $request->user();

        $categories = Category::whereNull('user_id')
            ->orWhere('user_id', $user->id)
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'categories' => $categories
        ]);
    }

    
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'type' => 'required|in:income,expense',
        ]);

        $exists = Category::where('user_id', $user->id)
            ->where('name', $validated['name'])
            ->where('type', $validated['type'])
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'You already have this category.'
            ], 422);
        }

        $category = Category::create([
            'user_id' => $user->id,
            'name' => $validated['name'],
            'type' => $validated['type'],
            'is_default' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Category created successfully.',
            'category' => $category
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        $category = Category::findOrFail($id);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'Default categories cannot be edited.'
            ], 403);
        }

        if ($category->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not allowed to edit this category.'
            ], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'type' => 'required|in:income,expense',
        ]);

        $exists = Category::where('user_id', $user->id)
            ->where('name', $validated['name'])
            ->where('type', $validated['type'])
            ->where('id', '!=', $category->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'You already have this category.'
            ], 422);
        }

        $category->update([
            'name' => $validated['name'],
            'type' => $validated['type'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Category updated successfully.',
            'category' => $category
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        $category = Category::findOrFail($id);

        if ($category->is_default) {
            return response()->json([
                'success' => false,
                'message' => 'Default categories cannot be deleted.'
            ], 403);
        }

        if ($category->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not allowed to delete this category.'
            ], 403);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully.'
        ]);
    }
}