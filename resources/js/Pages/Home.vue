<script setup>
import { Head } from '@inertiajs/vue3';

const services = [
    { number: '01', title: 'Hotels & Resorts', description: 'Find a welcoming stay, from peaceful mountain retreats to nature-side escapes.', href: '#stays' },
    { number: '02', title: 'Car Rentals', description: 'Take the road at your own pace with travel options for your next journey.', href: '#cars' },
    { number: '03', title: 'Holiday Packages', description: 'Bring together the places and experiences that make a trip memorable.', href: '#journeys' },
];
const destinations = [
    { name: 'Jim Corbett', subtitle: 'Into the wild', image: '/images/corbett.webp', tag: 'WILDERNESS' },
    { name: 'Kainchi Dham', subtitle: 'A moment of stillness', image: '/images/kainchi-dham.webp', tag: 'SPIRITUAL RETREAT' },
    { name: 'Kausani', subtitle: 'Where the mountains meet the sky', image: '/images/kausani.webp', tag: 'MOUNTAIN VIEWS' },
];
</script>

<template>
    <Head title="Discover Your Kind of Escape">
        <meta name="description" content="Explore Uttarakhand and the Himalayas with All Seasons Holidays. Discover hotels, car rentals and holiday packages." />
    </Head>
    <div class="site-shell">
        <div class="topline"><div class="container topline-inner"><span>Thoughtful journeys. Memorable seasons.</span><span class="topline-note">Explore Uttarakhand · Himachal Pradesh · The Himalayas</span></div></div>
        <header class="site-header"><div class="container nav-wrap">
            <a class="brand" href="/" aria-label="All Seasons Holidays home"><img src="/images/all-seasons-holidays-logo.webp" alt="All Seasons Holidays"></a>
            <nav class="main-nav" aria-label="Main navigation">
                <a href="#stays">Hotels & Resorts</a><a href="#cars">Car Rentals</a><a href="#journeys">Holiday Packages</a><a href="#destinations">Destinations</a><a href="#about">About Us</a><a class="nav-cta" href="#plan">Plan a Trip ↗</a>
            </nav>
        </div></header>
        <main>
            <section class="hero"><div class="hero-image" role="img" aria-label="Tiger in the forest at Jim Corbett National Park"></div><div class="hero-overlay"></div>
                <div class="container hero-content"><p class="eyebrow eyebrow-light"><span></span> YOUR JOURNEY, YOUR SEASON</p><h1>Find your kind<br>of <em>escape.</em></h1><p class="hero-copy">From forest trails to Himalayan horizons, discover places that stay with you.</p><a class="button button-red" href="#plan">Start planning <span>→</span></a><div class="hero-caption">⌖ &nbsp; Jim Corbett National Park</div></div>
                <div class="hero-pagination"><span class="active"></span><span></span><span></span></div>
            </section>
            <section class="search-wrap" id="plan"><div class="container"><div class="search-panel">
                <div class="search-title"><div><p class="eyebrow">LET'S GET YOU THERE</p><h2>What are you planning?</h2></div><p>Tell us a little about your trip.<br>We'll help you shape the rest.</p></div>
                <div class="search-tabs"><a class="active" href="#stays">⌂ &nbsp; Hotel stay</a><a href="#cars">◇ &nbsp; Car rental</a><a href="#journeys">✳ &nbsp; Holiday package</a></div>
                <form class="search-fields" @submit.prevent><label>DESTINATION<input type="text" placeholder="Where would you like to go?"></label><label>CHECK-IN / START DATE<input type="date"></label><label>CHECK-OUT / END DATE<input type="date"></label><label>GUESTS<select><option>2 guests</option><option>1 guest</option><option>3 guests</option><option>4 guests</option><option>5+ guests</option></select></label><button class="button button-navy" type="submit">Explore options <span>→</span></button></form>
                <p class="search-disclaimer">Booking search will be connected after the legacy booking workflow and database audit.</p>
            </div></div></section>
            <section class="intro-section" id="about"><div class="container intro-grid"><div class="intro-aside"><p class="eyebrow">ALL SEASONS. ALL STORIES.</p><span class="aside-rule"></span><span class="aside-script">A love for<br>the journey.</span></div><div class="intro-copy"><h2>Some places are more than a destination. <em>They're a feeling.</em></h2><p>Discover the mountains, forests and quiet corners of North India with All Seasons Holidays. Whether you are planning a relaxing stay, a road journey or a longer escape, let us help make the experience yours.</p><a class="text-link" href="#journeys">Discover our experiences <span>↗</span></a></div><div class="intro-seal">TRAVEL<br>AT YOUR<br>OWN PACE <b>✳</b></div></div></section>
            <section class="destinations-section" id="destinations"><div class="container"><div class="section-heading"><div><p class="eyebrow">A LITTLE CLOSER TO NATURE</p><h2>Places to <em>fall for.</em></h2></div><p>Find your way to the landscapes, landmarks<br>and little moments worth travelling for.</p></div>
                <div class="destination-grid"><a v-for="(destination, index) in destinations" :key="destination.name" class="destination-card" href="#plan"><img :src="destination.image" :alt="destination.name"><span class="destination-tag">0{{ index + 1 }} / {{ destination.tag }}</span><span class="destination-caption"><strong>{{ destination.name }}</strong><small>{{ destination.subtitle }}</small></span><span class="destination-arrow">↗</span></a></div>
            </div></section>
            <section class="services-section"><div class="container"><div class="section-heading"><div><p class="eyebrow">MAKE THE MOST OF EVERY SEASON</p><h2>Travel, <em>your way.</em></h2></div><p>From finding the right place to stay<br>to taking the scenic route.</p></div>
                <div class="service-grid"><article v-for="service in services" :id="service.number === '01' ? 'stays' : service.number === '02' ? 'cars' : 'journeys'" :key="service.number" class="service-card"><span class="service-number">{{ service.number }}</span><span class="service-symbol">✳</span><h3>{{ service.title }}</h3><p>{{ service.description }}</p><a class="text-link" :href="service.href">Explore <span>→</span></a></article></div>
            </div></section>
            <section class="closing-cta"><div class="container cta-inner"><div><p class="eyebrow eyebrow-light">YOUR NEXT SEASON STARTS HERE</p><h2>Let's make a little<br><em>room for wonder.</em></h2></div><a class="button button-light" href="#plan">Plan your escape <span>↗</span></a></div></section>
        </main>
        <footer class="site-footer"><div class="container footer-inner"><img src="/images/all-seasons-holidays-logo.webp" alt="All Seasons Holidays"><p>Thoughtful journeys across the mountains, forests and beautiful places of North India.</p><div class="footer-links"><a href="#stays">Hotels & Resorts</a><a href="#cars">Car Rentals</a><a href="#journeys">Holiday Packages</a><a href="#about">About</a></div></div><div class="container footer-bottom"><span>© All Seasons Holidays. All rights reserved.</span><span>Made for journeys worth remembering.</span></div></footer>
    </div>
</template>