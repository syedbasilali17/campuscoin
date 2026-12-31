<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->boolean('is_duplicate')
                ->default(false)
                ->after('ai_suggested_category_id');

            $table->boolean('is_unusual')
                ->default(false)
                ->after('is_duplicate');

            $table->string('intelligence_message', 255)
                ->nullable()
                ->after('is_unusual');
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn([
                'is_duplicate',
                'is_unusual',
                'intelligence_message',
            ]);
        });
    }
};