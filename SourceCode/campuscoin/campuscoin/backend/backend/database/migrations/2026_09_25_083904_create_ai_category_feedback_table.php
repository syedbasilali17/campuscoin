<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_category_feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('description', 255);
            $table->string('normalized_description', 255);
            $table->enum('type', ['income', 'expense']);
            $table->foreignId('suggested_category_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->foreignId('chosen_category_id')->constrained('categories')->cascadeOnDelete();
            $table->unsignedInteger('correction_count')->default(1);
            $table->timestamps();

            $table->index(['user_id', 'type', 'normalized_description'], 'ai_feedback_lookup_idx');
            $table->unique(
                ['user_id', 'type', 'normalized_description', 'chosen_category_id'],
                'ai_feedback_unique_correction'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_category_feedback');
    }
};
