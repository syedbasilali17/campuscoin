<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            // Income Categories
            ['name' => 'Allowance', 'type' => 'income'],
            ['name' => 'Part-time Job', 'type' => 'income'],
            ['name' => 'Scholarship', 'type' => 'income'],
            ['name' => 'Gift', 'type' => 'income'],
            ['name' => 'Other Income', 'type' => 'income'],

            // Expense Categories
            ['name' => 'Food', 'type' => 'expense'],
            ['name' => 'Transport', 'type' => 'expense'],
            ['name' => 'Hostel/Rent', 'type' => 'expense'],
            ['name' => 'Academics', 'type' => 'expense'],
            ['name' => 'Subscriptions', 'type' => 'expense'],
            ['name' => 'Entertainment', 'type' => 'expense'],
            ['name' => 'Miscellaneous', 'type' => 'expense'],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(
                [
                    'name' => $category['name'],
                    'type' => $category['type'],
                    'user_id' => null,
                ],
                [
                    'is_default' => true,
                ]
            );
        }
    }
}