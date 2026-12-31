<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Insight extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'month',
        'year',
        'total_income',
        'total_expenses',
        'balance',
        'top_category',
        'summary',
        'growth_flags',
        'recommendations',
        'is_bookmarked',
    ];

    protected $casts = [
        'total_income' => 'decimal:2',
        'total_expenses' => 'decimal:2',
        'balance' => 'decimal:2',
        'growth_flags' => 'array',
        'recommendations' => 'array',
        'is_bookmarked' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}