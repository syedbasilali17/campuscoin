<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'amount',
        'type',
        'description',
        'transaction_date',
        'ai_suggested_category_id',

    
        'is_duplicate',
        'is_unusual',
        'intelligence_message',

        'is_recurring',
        'recurrence_frequency',
        'next_recurring_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'date',

        'is_duplicate' => 'boolean',
        'is_unusual' => 'boolean',

        'is_recurring' => 'boolean',
        'next_recurring_date' => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function aiSuggestedCategory()
    {
        return $this->belongsTo(
            Category::class,
            'ai_suggested_category_id'
        );
    }
}