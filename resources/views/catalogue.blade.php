<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Forma — Product catalogue</title>
    @viteReactRefresh
    @vite('resources/js/catalogue.tsx')
</head>
<body>
    <div id="catalogue" data-products="{{ json_encode($products) }}"></div>
</body>
</html>
