<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#102c5c">
    <link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
    <meta name="description" content="Discover memorable stays, road journeys and holiday experiences with All Seasons Holidays.">
    <title inertia>{{ config('app.name', 'All Seasons Holidays') }}</title>
    <link rel="stylesheet" href="{{ asset('libs/mdb/css/mdb.min.css') }}">
    @vite('resources/js/app.js')
    @inertiaHead
</head>
<body>
    @inertia
    <script type="module" src="{{ asset('libs/mdb/js/mdb.es.min.js') }}"></script>
</body>
</html>