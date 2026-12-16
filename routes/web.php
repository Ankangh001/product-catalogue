<?php

use App\Http\Controllers\EnquiryController;
use App\Http\Resources\ProductResource;
use App\ProductProvider;
use Illuminate\Support\Facades\Route;

Route::get('/', function (ProductProvider $catalogue) {
    try {
        $products = $catalogue->products();
        $picks = array_flip(config('catalogue.featured'));
        usort($products, fn ($a, $b) => (($picks[$a['id']] ?? PHP_INT_MAX) <=> ($picks[$b['id']] ?? PHP_INT_MAX))
            ?: ($b['rating'] <=> $a['rating']) ?: ($a['id'] <=> $b['id']));

        return view('catalogue', ['products' => ProductResource::collection($products)->resolve()]);
    } catch (UnexpectedValueException $error) {
        report($error);

        return response()->view('catalogue', ['products' => []], 503);
    }
});

Route::get('/products/{id}/image', function (ProductProvider $catalogue, int $id) {
    try {
        [$type, $body] = $catalogue->image($id);
    } catch (UnexpectedValueException $error) {
        abort(502);
    }

    return response($body, 200, [
        'Content-Type' => $type,
        'Cache-Control' => 'public, max-age=3600',
        'X-Content-Type-Options' => 'nosniff',
    ]);
})->whereNumber('id');

Route::post('/enquiries', EnquiryController::class)->middleware('throttle:5,1');
