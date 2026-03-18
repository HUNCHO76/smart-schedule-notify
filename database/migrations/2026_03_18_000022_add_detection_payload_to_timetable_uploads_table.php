<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('timetable_uploads', function (Blueprint $table) {
            $table->json('detected_groups')->nullable()->after('status');
            $table->json('parsed_schedules')->nullable()->after('detected_groups');
            $table->string('suggested_group', 60)->nullable()->after('parsed_schedules');
            $table->string('selected_group', 60)->nullable()->after('suggested_group');
            $table->timestamp('confirmed_at')->nullable()->after('selected_group');
        });
    }

    public function down(): void
    {
        Schema::table('timetable_uploads', function (Blueprint $table) {
            $table->dropColumn([
                'detected_groups',
                'parsed_schedules',
                'suggested_group',
                'selected_group',
                'confirmed_at',
            ]);
        });
    }
};
