<?php

use Illuminate\\Support\\Facades\\Route;
use Inertia\\Inertia;

Route::get('/', function () {
    return Inertia::render('Home');
})->name('home');

Auth::routes();

Route::get('/home', [App\\Http\\Controllers\\HomeController::class, 'index'])->name('dashboard.home');