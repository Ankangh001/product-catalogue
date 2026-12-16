<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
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

    public function test_last_good_products_survive_a_temporary_failure(): void
    {
        Http::fakeSequence()->push([$this->product(1)])->pushStatus(503);
        $this->get('/')->assertOk();
        $this->travel(11)->minutes();
        $this->get('/')->assertOk()->assertViewHas('products', fn ($items) => $items[0]['id'] === 1);
        Http::assertSentCount(2);
    }

    public function test_enquiries_validate_input_and_reject_unknown_products(): void
    {
        Http::fake(['*' => Http::response([$this->product(1)])]);
        $this->postJson('/enquiries', ['email' => 'invalid'])
            ->assertJsonValidationErrors(['product_id', 'name', 'email']);
        $this->postJson('/enquiries', ['name' => 'Lee', 'email' => 'lee@example.test', 'product_id' => 99])
            ->assertStatus(422);
    }

    public function test_success_and_duplicate_prevention(): void
    {
        config(['mail.default' => 'array']);
        Http::fake(['*' => Http::response([$this->product(1)])]);
        $data = ['name' => 'Lee', 'email' => 'lee@example.test', 'product_id' => 1];
        $this->postJson('/enquiries', $data)->assertCreated();
        $this->postJson('/enquiries', $data)->assertConflict();
    }

    public function test_failed_mail_can_be_retried(): void
    {
        Http::fake(['*' => Http::response([$this->product(1)])]);
        $data = ['name' => 'Lee', 'email' => 'lee@example.test', 'product_id' => 1];
        Mail::shouldReceive('to')->twice()->andReturnSelf();
        Mail::shouldReceive('send')->twice()->andThrow(new \RuntimeException('Offline'));
        $this->postJson('/enquiries', $data)->assertStatus(503);
        $this->postJson('/enquiries', $data)->assertStatus(503);
    }
}
