# AllSeasonsZ development setup

## Stack
- Laravel 13
- Laravel UI (retained for existing authentication scaffolding)
- Inertia.js 2 with Vue 3
- Vue SSR using Inertia's Node renderer
- Vite
- Axios
- Locally hosted MDB Standard 9.4.0 under public/libs/mdb

## Install dependencies
Run from the repository root:

```bash
composer update inertiajs/inertia-laravel
npm install
```

If Composer or npm reports dependency conflicts, stop and share the complete output before changing framework versions.

## Development
```bash
php artisan serve
npm run dev
```

Production asset and SSR builds:
```bash
npm run build
php artisan inertia:start-ssr
```

Run the SSR process under a process manager such as Supervisor in production.

## Current implementation
- GET / renders the Inertia page Home.
- SSR entry: resources/js/ssr.js.
- Inertia root view: resources/views/app.blade.php.
- MDB CSS and ES module are referenced from public/libs/mdb.
- Axios remains configured in resources/js/bootstrap.js.
- Homepage Vue page: resources/js/Pages/Home.vue.
- Homepage styles: resources/css/app.css.

## Required image assets
Place the four supplied image files in public/images using these exact names:
- all-seasons-holidays-logo.webp
- corbett.webp
- kainchi-dham.webp
- kausani.webp

The homepage uses those paths. The binary images have not yet been committed to this repository.

## Booking and PWA status
Hotel, car-rental and holiday search UI is currently presentational only. It is not connected to inventory, pricing, enquiry storage or booking workflows. These must be built after auditing the legacy ASP application and database.

PWA manifest, service worker, offline strategy and installability are a subsequent milestone after the SSR build has been installed and verified.
