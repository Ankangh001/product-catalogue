<?php

namespace App;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use UnexpectedValueException;

class FakeStoreCatalogue
{
    private const BASE = 'https://fakestoreapi.com';

    public function products(): array
    {
        return Cache::remember('fake-store.products.v1', 600, function () {
            $rows = $this->fetch('/products')->json();
            if (! is_array($rows) || ! array_is_list($rows) || ! $rows) {
                throw new UnexpectedValueException('Invalid product list');
            }

            $products = [];
            foreach ($rows as $row) {
                if (! is_int($row['id'] ?? null) || ! is_string($row['title'] ?? null)
                    || ! is_string($row['category'] ?? null) || ! is_string($row['description'] ?? null)
                    || ! is_numeric($row['price'] ?? null) || ! is_numeric($row['rating']['rate'] ?? null)
                    || ! is_string($row['image'] ?? null)) {
                    continue;
                }

                $id = $row['id'];
                $products[$id] = [
                    'id' => $id,
                    'name' => trim($row['title']),
                    'description' => trim($row['description']),
                    'category' => $row['category'] === 'jewelery' ? 'Jewelry' : ucwords($row['category']),
                    'price' => (float) $row['price'],
                    'rating' => (float) $row['rating']['rate'],
                    'image' => $row['image'],
                ];
            }

            if (! $products) {
                throw new UnexpectedValueException('No usable products');
            }

            return $products;
        });
    }

    public function listing(): array
    {
        $products = $this->products();
        $picks = array_flip(config('catalogue.featured'));
        foreach ($products as $id => $product) {
            $products[$id]['image'] = "/products/{$id}/image";
        }

        usort($products, fn ($a, $b) => (($picks[$a['id']] ?? PHP_INT_MAX) <=> ($picks[$b['id']] ?? PHP_INT_MAX))
            ?: ($b['rating'] <=> $a['rating']) ?: ($a['id'] <=> $b['id']));

        return $products;
    }

    public function image(int $id): array
    {
        $url = $this->products()[$id]['image'] ?? '';
        abort_unless(preg_match('~^https://fakestoreapi\.com(/img/[\w.+-]+\.(?:jpg|jpeg|png|webp))$~iD', $url, $match), 404);

        return Cache::remember('fake-store.image.'.sha1($url), 86400, function () use ($match) {
            $body = $this->fetch($match[1])->body();
            $type = (new \finfo(FILEINFO_MIME_TYPE))->buffer($body);
            abort_unless(in_array($type, ['image/jpeg', 'image/png', 'image/webp'], true), 502);

            return [$type, $body];
        });
    }

    private function fetch(string $path): \Illuminate\Http\Client\Response
    {
        try {
            return Http::connectTimeout(3)->timeout(8)->withoutRedirecting()
                ->get(self::BASE.$path)->throw();
        } catch (ConnectionException|RequestException $error) {
            throw new UnexpectedValueException('Fake Store unavailable', 0, $error);
        }
    }
}
