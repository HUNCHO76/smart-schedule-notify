<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Services\RegistrationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function __construct(private readonly RegistrationService $registrationService) {}

    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function store(RegisterRequest $request): JsonResponse|RedirectResponse
    {
        $user = $this->registrationService->register($request->validated());

        Auth::login($user);

        if ($request->wantsJson()) {
            return response()->json(['user' => $user], 201);
        }

        return redirect(route('dashboard', absolute: false));
    }
}
