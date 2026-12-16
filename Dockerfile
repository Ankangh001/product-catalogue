FROM node:22-alpine AS assets
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM php:8.3-cli
RUN apt-get update && apt-get install -y --no-install-recommends unzip libonig-dev libxml2-dev \
    && docker-php-ext-install mbstring dom xml xmlwriter
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /app
COPY composer.* ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-autoloader
COPY . .
COPY --from=assets /app/public/build public/build
RUN composer dump-autoload --optimize
RUN touch .env && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views && chown -R www-data:www-data storage bootstrap/cache
USER www-data
CMD ["sh", "-c", "export APP_KEY=base64:$(php -r 'echo base64_encode(random_bytes(32));'); exec php artisan serve --no-reload --host=0.0.0.0 --port=8000"]
