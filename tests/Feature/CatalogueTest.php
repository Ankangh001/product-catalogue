<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CatalogueTest extends TestCase
{
    private function product(int $id): array
    {
        return [
            'id' => $id, 'title' => "Product $id", 'price' => 12.99,
            'category' => 'electronics', 'description' => 'Test item',
            'rating' => ['rate' => 4.3], 'image' => "https://fakestoreapi.com/img/$id.png",
        ];
    }

    public function test_catalogue_features_configured_ids_and_hides_provider_urls(): void
    {
        Http::fake(['https://fakestoreapi.com/products' => Http::response(
            array_map($this->product(...), [1, 5, 18, 11, 12, 3])
        )]);

        $this->get('/')->assertOk()->assertDontSee('fakestoreapi.com')
            ->assertViewHas('products', fn ($items) => array_column($items, 'id') === [3, 5, 11, 18, 12, 1]
                && $items[0]['image'] === '/products/3/image'
                && $items[0]['rating'] === 4.3);
        $this->get('/')->assertOk();
        Http::assertSentCount(1);
    }

    public function test_upstream_outage_is_not_cached(): void
    {
        Http::fakeSequence()->pushStatus(503)->push([$this->product(1)]);
        $this->get('/')->assertStatus(503)->assertViewHas('products', []);
        $this->get('/')->assertOk();
    }

    public function test_only_known_provider_images_can_be_requested(): void
    {
        $item = $this->product(1);
        $item['image'] = 'https://example.com/img/1.png';
        Http::fake(['https://fakestoreapi.com/products' => Http::response([$item])]);
        $this->get('/products/1/image')->assertNotFound();
        $this->get('/products/999/image')->assertNotFound();
        Http::assertSentCount(1);
    }
}

