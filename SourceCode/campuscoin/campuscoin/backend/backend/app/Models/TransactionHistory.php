<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransactionHistory extends Model
{
    protected $fillable = [
        'transaction_id',
        'user_id',
        'category_id',
        'amount',
        'type',
        'description',
        'transaction_date',
        'is_recurring',
        'recurrence_frequency',
        'next_recurring_date',
        'action',
        'action_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'date',
        'is_recurring' => 'boolean',
        'next_recurring_date' => 'date',
        'action_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}