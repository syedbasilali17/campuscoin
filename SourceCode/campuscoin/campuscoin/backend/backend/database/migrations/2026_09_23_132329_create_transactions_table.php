<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
   
    public function up(): void
{
    Schema::create('transactions', function (Blueprint $table) {
        $table->id();

        $table->foreignId('user_id')
              ->constrained()
              ->cascadeOnDelete();

        $table->foreignId('category_id')
              ->constrained()
              ->restrictOnDelete();

        $table->decimal('amount', 12, 2);

        $table->enum('type', ['income', 'expense']);

        $table->string('description')->nullable();

        $table->date('transaction_date');

        $table->unsignedBigInteger('ai_suggested_category_id')->nullable();

        $table->boolean('is_recurring')->default(false);

        $table->timestamps();

        $table->foreign('ai_suggested_category_id')
              ->references('id')
              ->on('categories')
              ->nullOnDelete();
    });
}

    
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
