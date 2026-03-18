<?php

namespace Tests\Feature\Api;

use App\Enums\UploadStatus;
use App\Models\User;
use App\Services\TimetableParserService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TimetableUploadApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_upload_returns_parse_preview_response(): void
    {
        Storage::fake('public');

        $this->mock(TimetableParserService::class, function ($mock): void {
            $mock->shouldReceive('extractText')
                ->once()
                ->andReturn("Monday 07:00 - 08:00 CYU_08103 LAB_7 BCS_1 Dr John");

            $mock->shouldReceive('parseSchedules')
                ->once()
                ->andReturn([
                    [
                        'course_name' => 'CYU_08103',
                        'group' => 'BCS_1',
                        'day' => 'Monday',
                        'start_time' => '07:00',
                        'end_time' => '08:00',
                        'room' => 'LAB_7',
                        'lecturer' => 'Dr John',
                    ],
                ]);
        });

        $user = User::factory()->create([
            'program' => 'BCS',
            'year' => 1,
        ]);

        $response = $this->actingAs($user)->postJson('/api/upload', [
            'file' => UploadedFile::fake()->create('timetable.pdf', 120, 'application/pdf'),
        ]);

        $response->assertCreated()
            ->assertJsonStructure([
                'message',
                'upload_id',
                'parsed_schedules',
                'detected_groups',
                'suggested_group',
                'manual_selection_required',
            ])
            ->assertJsonPath('suggested_group', 'BCS_1')
            ->assertJsonPath('manual_selection_required', false)
            ->assertJsonPath('parsed_schedules.0.course_name', 'CYU_08103');
    }

    public function test_confirm_saves_edited_schedules(): void
    {
        $user = User::factory()->create([
            'program' => 'BCS',
            'year' => 1,
        ]);

        $upload = $user->timetableUploads()->create([
            'file_name' => 'sample.pdf',
            'file_path' => 'timetables/sample.pdf',
            'status' => UploadStatus::Pending,
            'detected_groups' => ['BCS_1'],
            'parsed_schedules' => [
                [
                    'course_name' => 'CYU_08103',
                    'group' => 'BCS_1',
                    'day' => 'Monday',
                    'start_time' => '07:00',
                    'end_time' => '08:00',
                    'room' => 'LAB_7',
                    'lecturer' => null,
                ],
            ],
            'suggested_group' => 'BCS_1',
        ]);

        $response = $this->actingAs($user)->postJson('/api/confirm-group', [
            'upload_id' => $upload->id,
            'selected_group' => 'BCS_1',
            'schedules' => [
                [
                    'course_name' => 'CYU_08103',
                    'group' => 'BCS_1',
                    'day' => 'Monday',
                    'start_time' => '07:15',
                    'end_time' => '08:15',
                    'room' => 'LAB_8',
                    'lecturer' => 'Dr Jane',
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('selected_group', 'BCS_1')
            ->assertJsonPath('saved_count', 1)
            ->assertJsonPath('filtered_schedules.0.room', 'LAB_8');

        $this->assertDatabaseHas('schedules', [
            'user_id' => $user->id,
            'course_name' => 'CYU_08103',
            'group' => 'BCS_1',
            'day' => 'Monday',
            'start_time' => '07:15:00',
            'end_time' => '08:15:00',
            'room' => 'LAB_8',
            'lecturer' => 'Dr Jane',
            'is_active' => 1,
        ]);

        $this->assertDatabaseHas('timetable_uploads', [
            'id' => $upload->id,
            'selected_group' => 'BCS_1',
            'status' => UploadStatus::Completed->value,
        ]);
    }

    public function test_upload_parse_failure_returns_partial_safe_response(): void
    {
        Storage::fake('public');

        $this->mock(TimetableParserService::class, function ($mock): void {
            $mock->shouldReceive('extractText')
                ->once()
                ->andThrow(new \RuntimeException('Parser failed'));
        });

        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/upload', [
            'file' => UploadedFile::fake()->create('broken.pdf', 50, 'application/pdf'),
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('parsed_schedules', [])
            ->assertJsonPath('detected_groups', [])
            ->assertJsonPath('suggested_group', null)
            ->assertJsonPath('manual_selection_required', true);
    }
}
