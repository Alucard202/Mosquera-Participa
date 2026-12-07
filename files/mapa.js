/* =========================================================
   mapa.js - Funciones del mapa interactivo (Leaflet.js)
   Requiere: Leaflet cargado antes + app.js (objeto MP)
   ========================================================= */
const MapaMP = (() => {
  'use strict';

  const CENTRO = [4.7059, -74.2302]; // Mosquera, Cundinamarca

  /** Crea el mapa base con teselas de OpenStreetMap. */
  function crear(idElemento, zoom = 14) {
    const mapa = L.map(idElemento, { scrollWheelZoom: false }).setView(CENTRO, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; Colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);
    mapa.on('click', () => mapa.scrollWheelZoom.enable()); // evita "atrapar" el scroll de la página
    return mapa;
  }

  /** Marcador con forma de pin coloreado según el estado del reporte. */
  function icono(estado, categoria) {
    const color = MP.ESTADOS[estado].color;
    const ic = (MP.CATEGORIAS[categoria] || {}).icono || 'bi-geo-alt';
    return L.divIcon({
      className: '', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
      html: `<span class="pin" style="background:${color}"><i class="bi ${ic}"></i></span>`
    });
  }

  /** Dibuja los reportes en una capa. Devuelve la capa para poder limpiarla. */
  function pintar(mapa, lista, capaAnterior) {
    if (capaAnterior) capaAnterior.clearLayers();
    const capa = capaAnterior || L.layerGroup().addTo(mapa);
    lista.forEach(r => {
      const cat = MP.CATEGORIAS[r.categoria];
      L.marker([r.lat, r.lng], { icon: icono(r.estado, r.categoria), title: r.titulo })
        .bindPopup(`
          <strong>${MP.esc(r.titulo)}</strong><br>
          <small>${cat.label} · ${MP.esc(r.barrio)}</small><br>
          ${MP.badge(r.estado)}<br>
          <small class="text-muted">${MP.esc(r.id)}</small>
          <div class="mt-1"><a href="reportes.html?id=${encodeURIComponent(r.id)}">Ver detalle</a></div>`)
        .addTo(capa);
    });
    return capa;
  }

  /**
   * Selector de ubicación: el usuario hace clic y se fija un marcador arrastrable.
   * alCambiar(lat, lng) se llama cada vez que cambia la posición.
   */
  function selector(mapa, alCambiar) {
    let marcador = null;
    const fijar = (lat, lng, centrar) => {
      if (!marcador) {
        marcador = L.marker([lat, lng], { draggable: true }).addTo(mapa);
        marcador.on('dragend', () => { const p = marcador.getLatLng(); alCambiar(p.lat, p.lng); });
      } else marcador.setLatLng([lat, lng]);
      if (centrar) mapa.setView([lat, lng], 17);
      alCambiar(lat, lng);
    };
    mapa.on('click', (e) => fijar(e.latlng.lat, e.latlng.lng, false));
    return { fijar };
  }

  return { CENTRO, crear, pintar, selector };
})();
