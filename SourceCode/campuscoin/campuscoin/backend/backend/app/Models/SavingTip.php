<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SavingTip extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'message',
        'tip_type',
        'priority',
        'category_id',
        'is_pinned',
        'is_dismissed',
        'generated_at',
    ];

    protected $casts = [
        'priority' => 'integer',
        'is_pinned' => 'boolean',
        'is_dismissed' => 'boolean',
        'generated_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}