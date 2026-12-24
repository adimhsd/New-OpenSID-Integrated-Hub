import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as React from 'react';
import { cn } from '@/lib/utils';

export interface MapMarker {
    id: number;
    lat: number;
    lng: number;
    title: string;
    subtitle?: string;
}

/**
 * Peta Leaflet + OpenStreetMap (tanpa API key). circleMarker dipakai agar tidak perlu aset ikon PNG.
 * onPick: bila diisi, klik peta mengirim koordinat (dipakai di form admin).
 */
export function LeafletMap({
    markers,
    center,
    zoom = 15,
    onPick,
    className,
    label,
}: {
    markers: MapMarker[];
    center: [number, number];
    zoom?: number;
    onPick?: (lat: number, lng: number) => void;
    className?: string;
    label: string;
}) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const mapRef = React.useRef<L.Map | null>(null);
    const layerRef = React.useRef<L.LayerGroup | null>(null);
    const pickRef = React.useRef(onPick);
    pickRef.current = onPick;

    React.useEffect(() => {
        if (!containerRef.current) return;
        const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(center, zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        layerRef.current = L.layerGroup().addTo(map);
        map.on('click', (e: L.LeafletMouseEvent) => pickRef.current?.(Number(e.latlng.lat.toFixed(7)), Number(e.latlng.lng.toFixed(7))));
        mapRef.current = map;
        return () => {
            map.remove();
            mapRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    React.useEffect(() => {
        const map = mapRef.current;
        const layer = layerRef.current;
        if (!map || !layer) return;
        layer.clearLayers();
        markers.forEach((m) => {
            const popup = document.createElement('div');
            const strong = document.createElement('strong');
            strong.textContent = m.title;
            popup.appendChild(strong);
            if (m.subtitle) {
                const small = document.createElement('div');
                small.textContent = m.subtitle;
                popup.appendChild(small);
            }
            L.circleMarker([m.lat, m.lng], { radius: 9, color: '#ffffff', weight: 2, fillColor: '#1E40AF', fillOpacity: 0.95 })
                .bindPopup(popup)
                .bindTooltip(m.title)
                .addTo(layer);
        });
        // Tanpa animasi kamera (aman untuk prefers-reduced-motion)
        if (markers.length > 1) {
            map.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number])), { padding: [32, 32], animate: false, maxZoom: 17 });
        } else if (markers.length === 1) {
            map.setView([markers[0].lat, markers[0].lng], Math.max(map.getZoom(), zoom), { animate: false });
        }
    }, [markers, zoom]);

    return (
        <div
            ref={containerRef}
            role="region"
            aria-label={label}
            className={cn('isolate z-0 h-80 w-full overflow-hidden rounded-xl border border-border bg-muted', onPick && 'cursor-crosshair', className)}
        />
    );
}
