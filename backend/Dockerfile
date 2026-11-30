# Backend Dockerfile — Laravel 11 (php artisan serve dev server)
FROM php:8.2-cli

WORKDIR /var/www

# System deps + PHP extensions for Laravel
RUN apt-get update && apt-get install -y --no-install-recommends \
    git curl unzip libzip-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo pdo_mysql zip pcntl bcmath \
    && rm -rf /var/lib/apt/lists/*

# Composer
COPY --from=composer:2.7 /usr/bin/composer /usr/bin/composer

# App source
COPY . /var/www

# Install PHP deps
RUN composer install --no-interaction --no-dev --optimize-autoloader

# Permissions for Laravel storage
RUN mkdir -p storage/logs storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 8000

# Lightweight dev server (php artisan serve). For production use nginx + php-fpm.
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
