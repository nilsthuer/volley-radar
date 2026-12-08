import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { type CityLocation, GERMAN_STATES } from '../data/germanyCities';
import type { GermanState, Tournament } from '../types/tournament';
import {
  CATEGORY_LABELS,
  formatTournamentDate,
  STATUS_CONFIG,
  SURFACE_SHORT,
} from '../utils/formatters';

interface TournamentMapProps {
  tournaments: Tournament[];
  selectedId: string | null;
  hoveredId: string | null;
  originCity: CityLocation | null;
  radiusKm: number;
  regionFilter: 'all' | GermanState;
  onSelect: (tournament: Tournament) => void;
}

function getRegionView(region: 'all' | GermanState): {
  center: [number, number];
  zoom: number;
} {
  const match = GERMAN_STATES.find((s) => s.id === region);
  return match
    ? { center: match.center, zoom: match.zoom }
    : { center: [51.16, 10.45], zoom: 6 };
}

function getPinColor(t: Tournament): string {
  if (t.featured) return '#EA580C'; // Vibrant volleyball orange
  if (t.surface === 'beach-outdoor' || t.surface === 'beach-indoor') return '#0D9488'; // Beach teal
  if (t.surface === 'rasen') return '#65A30D'; // Grass green
  return '#1E293B'; // Indoor navy
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function TournamentMap({
  tournaments,
  selectedId,
  hoveredId,
  originCity,
  radiusKm,
  regionFilter,
  onSelect,
}: TournamentMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initial = getRegionView(regionFilter);
    const map = L.map(containerRef.current, {
      center: initial.center,
      zoom: initial.zoom,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap-Mitwirkende',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    radiusLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Re-center smoothly when switching state filter
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const view = getRegionView(regionFilter);
    map.setView(view.center, view.zoom, { animate: true });
  }, [regionFilter]);

  // Draw radius ring when origin city is active
  useEffect(() => {
    const map = mapRef.current;
    const layer = radiusLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (originCity && radiusKm > 0) {
      L.circle([originCity.lat, originCity.lng], {
        radius: radiusKm * 1000,
        color: '#EA580C',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: '#FB923C',
        fillOpacity: 0.08,
      }).addTo(layer);

      L.circleMarker([originCity.lat, originCity.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#EA580C',
        fillOpacity: 1,
      })
        .bindTooltip(`Dein Standort: ${originCity.name}`, { direction: 'top' })
        .addTo(layer);
    }
  }, [originCity, radiusKm]);

  // Render markers whenever tournaments or active state change
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    tournaments.forEach((t) => {
      const isActive = t.id === selectedId || t.id === hoveredId;
      const bg = getPinColor(t);
      const label = t.format;

      const icon = L.divIcon({
        className: 'volley-marker-wrapper',
        html: `<div class="volley-pin ${isActive ? 'is-active' : ''}" style="background:${bg};">${escapeHtml(label)}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([t.lat, t.lng], {
        icon,
        zIndexOffset: isActive ? 500 : t.featured ? 200 : 0,
      });

      const status = STATUS_CONFIG[t.registrationStatus];
      const popupEl = document.createElement('div');
      popupEl.className = 'p-3.5 text-slate-900';
      popupEl.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wide text-orange-600">${escapeHtml(SURFACE_SHORT[t.surface])} · ${escapeHtml(CATEGORY_LABELS[t.category])} ${escapeHtml(t.format)}</span>
          <span class="text-[11px] font-medium px-2 py-0.5 rounded-full ${status.badgeClass}">${escapeHtml(status.label)}</span>
        </div>
        <div class="font-bold text-sm leading-snug text-slate-900 mb-1">${escapeHtml(t.title)}</div>
        <div class="text-xs text-slate-600 mb-2">
          <div>${escapeHtml(formatTournamentDate(t))}</div>
          <div>${escapeHtml(t.city)} · ${escapeHtml(t.venue)}</div>
          <div class="mt-1 font-medium text-slate-800">${t.licenseRequired ? 'Lizenz/Pass nötig' : 'Kein Spielerpass nötig'} · ${t.entryFeeEuro > 0 ? `${t.entryFeeEuro} €` : 'laut Ausschreibung'}</div>
        </div>
        <button data-open-id="${escapeHtml(t.id)}" class="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer">
          Voraussetzungen & Details
        </button>
      `;

      const btn = popupEl.querySelector('button');
      if (btn) {
        btn.addEventListener('click', () => onSelect(t));
      }

      marker.bindPopup(popupEl);
      marker.addTo(layer);
    });
  }, [tournaments, selectedId, hoveredId, onSelect]);

  // Smooth pan when a tournament card is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const found = tournaments.find((t) => t.id === selectedId);
    if (found) {
      map.panTo([found.lat, found.lng], { animate: true, duration: 0.4 });
    }
  }, [selectedId, tournaments]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
      <div ref={containerRef} className="h-full w-full min-h-[380px]" />

      {/* Map legend */}
      <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-xl bg-white/95 px-3 py-2 text-[11px] font-medium text-slate-700 shadow-md backdrop-blur">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EA580C]" />
          Highlight
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#1E293B]" />
          Halle
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" />
          Beach
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#65A30D]" />
          Rasen
        </span>
      </div>
    </div>
  );
}
