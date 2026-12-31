<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AiCategoryFeedback extends Model
{
    use HasFactory;

    protected $table = 'ai_category_feedback';

    protected $fillable = [
        'user_id',
        'description',
        'normalized_description',
        'type',
        'suggested_category_id',
        'chosen_category_id',
        'correction_count',
    ];

    protected $casts = [
        'correction_count' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function suggestedCategory()
    {
        return $this->belongsTo(Category::class, 'suggested_category_id');
    }

    public function chosenCategory()
    {
        return $this->belongsTo(Category::class, 'chosen_category_id');
    }
}
