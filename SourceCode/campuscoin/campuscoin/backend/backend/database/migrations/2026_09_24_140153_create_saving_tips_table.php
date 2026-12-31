<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saving_tips', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('title', 150);

            $table->text('message');

            $table->string('tip_type', 50);

            $table->unsignedTinyInteger('priority')
                ->default(1);

            $table->foreignId('category_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->boolean('is_pinned')
                ->default(false);

            $table->boolean('is_dismissed')
                ->default(false);

            $table->timestamp('generated_at')
                ->useCurrent();

            $table->timestamps();

            $table->index([
                'user_id',
                'is_dismissed',
                'priority'
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saving_tips');
    }
};