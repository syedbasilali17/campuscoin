<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_activities', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('transaction_id')
                ->constrained('transactions')
                ->cascadeOnDelete();

            $table->enum('activity_type', ['viewed', 'edited']);

            $table->timestamp('activity_at')->useCurrent();

            $table->timestamps();

            $table->index(['user_id', 'activity_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_activities');
    }
};