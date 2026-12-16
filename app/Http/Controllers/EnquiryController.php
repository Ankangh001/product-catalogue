<?php

namespace App\Http\Controllers;

use App\Http\Requests\EnquiryRequest;
use App\Mail\ProductEnquiry;
use App\ProductProvider;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Mail;
use Throwable;

class EnquiryController
{
    public function __invoke(EnquiryRequest $request, ProductProvider $catalogue): JsonResponse
    {
        $data = $request->validated();
        try {
            $product = $catalogue->products()[$data['product_id']] ?? null;
        } catch (\UnexpectedValueException) {
            return response()->json(['message' => 'Cannot verify this product. Try again shortly.'], 503);
        }
        if (! $product) {
            return response()->json(['message' => 'This product is no longer available.'], 422);
        }

        $key = 'enquiry:'.hash('sha256', json_encode($data));
        if (! Cache::add($key, true, 60)) {
            return response()->json(['message' => 'This enquiry was already submitted. Please wait a minute.'], 409);
        }

        try {
            $sent = Mail::to(config('catalogue.sales'))->send(new ProductEnquiry($product, $data));
            if (! $sent) {
                throw new \RuntimeException('Mail transport did not accept enquiry');
            }
        } catch (Throwable $error) {
            Cache::forget($key);
            report($error);

            return response()->json(['message' => 'We could not send your enquiry. Please try again.'], 503);
        }

        return response()->json(['message' => 'Thank you!'], 201);
    }
}
