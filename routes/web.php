<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationLogController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\TimetableUploadController;
use App\Http\Controllers\Api\UserProfileController;
use Illuminate\Support\Facades\Route;

Route::get('/dashboard', fn () => view('app'))
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Breeze auth routes (login, register, logout) – now return JSON for SPA
require __DIR__.'/auth.php';

// API routes (session-based, CSRF-protected)
Route::prefix('api')->group(function () {

    // Current authenticated user (returns null for guests)
    Route::get('auth/user', [AuthController::class, 'user']);

    Route::middleware('auth')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index']);

        Route::get('schedules', [ScheduleController::class, 'index']);
        Route::post('schedules', [ScheduleController::class, 'store']);
        Route::delete('schedules/{schedule}', [ScheduleController::class, 'destroy']);

        Route::get('profile', [UserProfileController::class, 'show']);
        Route::put('profile', [UserProfileController::class, 'update']);

        Route::get('notifications', [NotificationLogController::class, 'index']);

        Route::post('upload', [TimetableUploadController::class, 'upload']);
        Route::post('confirm-group', [TimetableUploadController::class, 'confirmGroup']);
        Route::post('timetable-uploads', [TimetableUploadController::class, 'store']);
    });
});

// SPA – serve app.blade.php for every non-API URL
Route::get('/{any?}', fn () => view('app'))->where('any', '^(?!api|sanctum).*$');
