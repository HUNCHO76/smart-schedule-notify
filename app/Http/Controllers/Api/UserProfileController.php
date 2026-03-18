<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfileRequest;
use App\Services\UserProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserProfileController extends Controller
{
    public function __construct(private readonly UserProfileService $profileService) {}

    public function show(Request $request): JsonResponse
    {
        return response()->json(
            $this->profileService->getProfile($request->user())
        );
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $this->profileService->updateProfile($request->user(), $request->validated());

        return response()->json(['message' => __('messages.profile_saved')]);
    }
}
