import '../css/app.css';
import { createInertiaApp, router, type ResolvedComponent } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import type { SharedProps } from '@/types';

let currentAppName = 'OpenSID Integrated Hub';
let currentSiteName = '';

const syncBrandFromProps = (props: Partial<SharedProps> | undefined) => {
    if (typeof props?.appName === 'string' && props.appName.trim() !== '') {
        currentAppName = props.appName.trim();
    }
    if (props?.village) {
        currentSiteName = `${props.village.sebutan_desa} ${props.village.nama_desa}`.trim();
    }
};

const formatBrandTitle = (title?: string): string => {
    const brand = currentSiteName ? `${currentAppName} | ${currentSiteName}` : currentAppName;
    const raw = (title ?? '').trim();
    if (!raw || raw === brand) {
        return brand;
    }

    if (currentSiteName) {
        const escaped = currentSiteName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const cleaned = raw.replace(new RegExp(`\\s*[—|-]\\s*${escaped}$`), '').trim();
        if (cleaned.includes(brand)) {
            return cleaned;
        }
        return cleaned ? `${cleaned} — ${brand}` : brand;
    }

    return raw.includes(brand) ? raw : `${raw} — ${brand}`;
};

createInertiaApp({
    title: formatBrandTitle,
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob<{ default: ResolvedComponent }>('./pages/**/*.tsx'),
        ).then((mod) => mod.default),
    setup({ el, App, props }) {
        syncBrandFromProps(props.initialPage.props as Partial<SharedProps>);
        router.on('navigate', (event) => {
            syncBrandFromProps(event.detail.page.props as Partial<SharedProps>);
        });
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#1E40AF',
    },
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
            // Abaikan bila browser/mode privat memblokir registrasi Service Worker
        });
    });
}
