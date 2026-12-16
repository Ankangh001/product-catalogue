<?php

return [
    'sales' => env('SALES_EMAIL', 'sales@forma.test'),
    // Curated homepage order. Missing picks are replaced by rating, then ID.
    'featured' => [3, 5, 11, 18, 12],
];
