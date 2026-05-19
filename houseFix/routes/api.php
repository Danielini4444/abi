<?php

use App\Models\Inventory;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;

/*
|--------------------------------------------------------------------------
| Public routes
|--------------------------------------------------------------------------
*/

Route::post('/login', function (Request $request) {
    $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string'],
        'device_name' => ['sometimes', 'string'],
    ]);

    $user = User::where('email', $request->email)->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['Credenciales inválidas.'],
        ]);
    }

    $token = $user->createToken($request->device_name ?? 'api-token')->plainTextToken;

    return response()->json([
        'token' => $token,
        'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email],
    ]);
});

Route::post('/public/ai/ask', function (Request $request) {
    $request->validate([
        'prompt' => ['required', 'string', 'max:4000'],
    ]);

    $apiKey = config('services.gemini.key');
    if (! $apiKey) {
        return response()->json([
            'error' => 'Gemini no está configurado. Define GEMINI_API_KEY en .env.',
        ], 503);
    }

    $model = config('services.gemini.model', 'gemini-2.5-flash');
    $url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

    $response = Http::timeout(30)
        ->withHeaders(['x-goog-api-key' => $apiKey])
        ->post($url, [
            'contents' => [
                ['parts' => [['text' => $request->prompt]]],
            ],
        ]);

    if ($response->failed()) {
        return response()->json([
            'error' => 'Gemini API falló.',
            'status' => $response->status(),
            'detail' => $response->json('error.message'),
        ], 502);
    }

    $text = $response->json('candidates.0.content.parts.0.text');

    return response()->json([
        'model' => $model,
        'answer' => $text,
    ]);
});

/*
|--------------------------------------------------------------------------
| Private routes (require Bearer token)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', function (Request $request) {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'logged out']);
    });

    Route::get('/me', fn (Request $request) => $request->user()->only(['id', 'name', 'email']));

    Route::get('/status', fn () => response()->json([
        'app' => config('app.name'),
        'status' => 'ok',
        'time' => now()->toIso8601String(),
    ]));

    Route::get('/services', function (Request $request) {
        $perPage = min((int) $request->query('per_page', 15), 100);

        $query = Service::query()
            ->with(['client:id,name', 'user:id,name'])
            ->select(['id', 'client_id', 'user_id', 'device_type', 'brand_model', 'status', 'total_cost', 'received_date']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $services = $query->orderByDesc('id')->paginate($perPage);

        $services->getCollection()->transform(fn ($s) => [
            'id' => $s->id,
            'device_type' => $s->device_type,
            'brand_model' => $s->brand_model,
            'status' => $s->status,
            'status_label' => $s->status_label,
            'total_cost' => $s->total_cost,
            'received_date' => $s->received_date,
            'client' => $s->client?->name,
            'technician' => $s->user?->name,
        ]);

        return response()->json($services);
    });

    Route::get('/services/{service}', function (Service $service) {
        $service->load(['client:id,name,phone', 'user:id,name']);

        return response()->json([
            'id' => $service->id,
            'device_type' => $service->device_type,
            'brand_model' => $service->brand_model,
            'issue_description' => $service->issue_description,
            'diagnosis' => $service->diagnosis,
            'status' => $service->status,
            'status_label' => $service->status_label,
            'labor_cost' => $service->labor_cost,
            'total_cost' => $service->total_cost,
            'received_date' => $service->received_date,
            'delivered_date' => $service->delivered_date,
            'client' => $service->client ? [
                'id' => $service->client->id,
                'name' => $service->client->name,
                'phone' => $service->client->phone,
            ] : null,
            'technician' => $service->user ? [
                'id' => $service->user->id,
                'name' => $service->user->name,
            ] : null,
        ]);
    });

    Route::get('/inventory', function (Request $request) {
        $perPage = min((int) $request->query('per_page', 15), 100);

        $query = Inventory::query()
            ->where('is_active', 1)
            ->select(['id', 'name', 'sku', 'description', 'price', 'image_path']);

        if ($search = $request->query('q')) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%"));
        }

        return response()->json($query->orderBy('name')->paginate($perPage));
    });

    Route::get('/inventory/{inventory}', function (Inventory $inventory) {
        if (! $inventory->is_active) {
            abort(404);
        }

        return response()->json([
            'id' => $inventory->id,
            'name' => $inventory->name,
            'sku' => $inventory->sku,
            'description' => $inventory->description,
            'price' => $inventory->price,
            'image_path' => $inventory->image_path,
        ]);
    });

    Route::get('/stats', function () {
        return response()->json([
            'services' => [
                'total' => Service::count(),
                'by_status' => Service::select('status', DB::raw('COUNT(*) as count'))
                    ->groupBy('status')
                    ->pluck('count', 'status'),
            ],
            'inventory' => [
                'active_items' => Inventory::where('is_active', 1)->count(),
            ],
            'clients' => DB::table('clients')->count(),
            'generated_at' => now()->toIso8601String(),
        ]);
    });
});
