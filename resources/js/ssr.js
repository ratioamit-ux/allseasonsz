import { createServer } from '@inertiajs/vue3/server';
import { createInertiaApp } from '@inertiajs/vue3';
import { renderToString } from '@vue/server-renderer';
import { createSSRApp, h } from 'vue';

const pages = import.meta.glob('./Pages/**/*.vue', { eager: true });

createServer((page) =>
    createInertiaApp({
        page,
        render: renderToString,
        title: (title) => title ? `${title} | All Seasons Holidays` : 'All Seasons Holidays',
        resolve: (name) => {
            const pageModule = pages[`./Pages/${name}.vue`];

            if (!pageModule) {
                throw new Error(`Page not found during SSR: ${name}`);
            }

            return pageModule;
        },
        setup: ({ App, props, plugin }) =>
            createSSRApp({ render: () => h(App, props) }).use(plugin),
    }),
);