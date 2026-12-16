<?php

use App\FakeStoreCatalogue;
use Illuminate\Support\Facades\Route;

Route::get('/', function (FakeStoreCatalogue $catalogue) {
    try {
        return view('catalogue', ['products' => $catalogue->listing()]);
    } catch (UnexpectedValueException $error) {
        report($error);

        return response()->view('catalogue', ['products' => []], 503);
    }
});

Route::get('/products/{id}/image', function (FakeStoreCatalogue $catalogue, int $id) {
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
