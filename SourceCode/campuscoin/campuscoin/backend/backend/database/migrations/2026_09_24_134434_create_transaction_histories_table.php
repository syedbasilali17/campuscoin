<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaction_histories', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('transaction_id');

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->unsignedBigInteger('category_id');

            $table->decimal('amount', 12, 2);

            $table->enum('type', [
                'income',
                'expense'
            ]);

            $table->string('description')->nullable();

            $table->date('transaction_date');

            $table->boolean('is_recurring')->default(false);

            $table->string('recurrence_frequency')->nullable();

            $table->date('next_recurring_date')->nullable();

            $table->enum('action', [
                'updated',
                'deleted'
            ]);

            $table->timestamp('action_at')->useCurrent();

            $table->timestamps();

            $table->index('transaction_id');
            $table->index(['user_id', 'action']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_histories');
    }
};