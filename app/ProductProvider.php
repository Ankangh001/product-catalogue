<?php

namespace App;

interface ProductProvider
{
    public function products(): array;

    public function image(int $id): array;
}
