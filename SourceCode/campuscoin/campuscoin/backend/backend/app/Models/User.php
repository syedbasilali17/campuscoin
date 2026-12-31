<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'academic_year',
        'monthly_allowance',
        'savings_goal',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
public function categories()
{
    return $this->hasMany(Category::class);
}
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'monthly_allowance' => 'decimal:2',
            'savings_goal' => 'decimal:2',
        ];
    }
    public function transactions()
{
    return $this->hasMany(Transaction::class);
}
public function budgets()
{
    return $this->hasMany(Budget::class);
}
public function reactivationRequests()
{
    return $this->hasMany(ReactivationRequest::class);
}
}