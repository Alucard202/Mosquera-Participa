/* =========================================================
   app.js - Lógica compartida de Mosquera Participa
   - Datos de ejemplo + persistencia en localStorage
   - Navbar y footer consistentes en todas las páginas
   - Utilidades (escape de HTML, fechas, tarjetas de reporte)
   ========================================================= */
const MP = (() => {
  'use strict';

  const LLAVE = 'mp_reportes_v1';
  const LLAVE_APOYOS = 'mp_apoyos_v1';

  /* Estados del reporte (los mismos del panel admin) */
  const ESTADOS = {
    pendiente: { label: 'Pendiente',   color: '#FF8F00', clase: 'estado-pendiente' },
    revision:  { label: 'En revisión', color: '#1565C0', clase: 'estado-revision' },
    resuelto:  { label: 'Resuelto',    color: '#1B5E20', clase: 'estado-resuelto' }
  };

  /* Categorías de problemáticas (iconos de Bootstrap Icons) */
  const CATEGORIAS = {
    huecos:    { label: 'Huecos',             icono: 'bi-cone-striped' },
    basuras:   { label: 'Basuras',            icono: 'bi-trash3' },
    alumbrado: { label: 'Alumbrado',          icono: 'bi-lightbulb' },
    seguridad: { label: 'Seguridad',          icono: 'bi-shield-exclamation' },
    servicios: { label: 'Servicios públicos', icono: 'bi-droplet-half' }
  };

  const BARRIOS = ['Centro', 'El Porvenir', 'San Antonio', 'Villa Diana', 'Tierra Grande', 'Zona Industrial', 'Otro'];

  /* ---------- Datos de ejemplo (se crean la primera vez) ---------- */
  function sembrar() {
    const ahora = Date.now(), dia = 864e5;
    const r = (n, titulo, descripcion, categoria, barrio, lat, lng, estado, dias, apoyos) => ({
      id: 'MP-2026-' + String(n).padStart(4, '0'), titulo, descripcion, categoria, barrio,
      lat, lng, estado, apoyos, foto: null, fecha: new Date(ahora - dias * dia).toISOString()
    });
    return [
      r(155, 'Poste sin luz frente al parque', 'Llevamos dos semanas sin alumbrado en la calle del parque principal; en la noche es muy oscuro.', 'alumbrado', 'Centro', 4.7062, -74.2299, 'pendiente', 0, 4),
      r(153, 'Robos frecuentes en paradero', 'En la noche se han presentado varios hurtos a personas que esperan el bus.', 'seguridad', 'El Porvenir', 4.7118, -74.2351, 'pendiente', 1, 12),
      r(151, 'Falta de patrullaje en la zona', 'Solicitamos presencia de la policía en horas de la noche.', 'seguridad', 'Villa Diana', 4.6985, -74.2262, 'revision', 3, 9),
      r(150, 'Fuga de agua en la vía', 'Hay una fuga que lleva días y está dañando el pavimento.', 'servicios', 'Zona Industrial', 4.7021, -74.2188, 'revision', 4, 7),
      r(148, 'Basura acumulada en esquina', 'No ha pasado el camión recolector y la basura ya invade la calle.', 'basuras', 'San Antonio', 4.7003, -74.2331, 'revision', 3, 6),
      r(146, 'Hueco grande en la vía principal', 'Un hueco profundo que puede dañar vehículos y motos.', 'huecos', 'Tierra Grande', 4.7091, -74.2245, 'pendiente', 5, 15),
      r(142, 'Hueco peligroso cerca al colegio', 'Los niños deben esquivar el hueco al salir de clase.', 'huecos', 'Centro', 4.7051, -74.2312, 'revision', 2, 21),
      r(139, 'Punto crítico de basuras en el parque', 'Se recogieron los escombros y se instaló señalización.', 'basuras', 'El Porvenir', 4.7135, -74.2284, 'resuelto', 6, 18),
      r(133, 'Hueco en la entrada de la bodega', 'Fue reparado por la secretaría de infraestructura.', 'huecos', 'Zona Industrial', 4.7044, -74.2152, 'resuelto', 9, 11),
      r(129, 'Alcantarilla sin tapa', 'Se instaló la tapa y se cerró el reporte.', 'servicios', 'Villa Diana', 4.6962, -74.2318, 'resuelto', 12, 8)
    ];
  }

  /* ---------- Persistencia ---------- */
  function leer(llave, defecto) {
    try { const v = JSON.parse(localStorage.getItem(llave)); return v ?? defecto; }
    catch (e) { return defecto; }
  }
  function escribir(llave, valor) {
    try { localStorage.setItem(llave, JSON.stringify(valor)); return true; }
    catch (e) { return false; } // p. ej. cuota llena por fotos grandes
  }

  function reportes() {
    let lista = leer(LLAVE, null);
    if (!lista) { lista = sembrar(); escribir(LLAVE, lista); }
    return lista;
  }
  const guardar = (lista) => escribir(LLAVE, lista);

  /** Crea un reporte nuevo y devuelve el objeto guardado (o null si falla). */
  function agregar(datos) {
    const lista = reportes();
    const mayor = lista.reduce((m, x) => Math.max(m, parseInt(x.id.slice(-4), 10)), 0);
    const nuevo = {
      ...datos, estado: 'pendiente', apoyos: 0, fecha: new Date().toISOString(),
      id: 'MP-2026-' + String(mayor + 1).padStart(4, '0')
    };
    lista.unshift(nuevo);
    return guardar(lista) ? nuevo : null;
  }

  function cambiarEstado(id, estado) {
    const lista = reportes();
    const item = lista.find(x => x.id === id);
    if (item && ESTADOS[estado]) { item.estado = estado; guardar(lista); }
  }
  function eliminar(id) { guardar(reportes().filter(x => x.id !== id)); }
  function reiniciar() { localStorage.removeItem(LLAVE); localStorage.removeItem(LLAVE_APOYOS); }

  /** Un apoyo por dispositivo y por reporte. Devuelve el nuevo total o null. */
  function apoyar(id) {
    const hechos = leer(LLAVE_APOYOS, []);
    if (hechos.includes(id)) return null;
    const lista = reportes();
    const item = lista.find(x => x.id === id);
    if (!item) return null;
    item.apoyos += 1;
    hechos.push(id);
    guardar(lista); escribir(LLAVE_APOYOS, hechos);
    return item.apoyos;
  }
  const yaApoyado = (id) => leer(LLAVE_APOYOS, []).includes(id);

  /** Conteo por estado: { total, pendiente, revision, resuelto } */
  function conteos(lista = reportes()) {
    const c = { total: lista.length, pendiente: 0, revision: 0, resuelto: 0 };
    lista.forEach(x => { c[x.estado]++; });
    return c;
  }

  /* ---------- Utilidades ---------- */
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fecha = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  const badge = (estado) => `<span class="badge badge-estado ${ESTADOS[estado].clase}">${ESTADOS[estado].label}</span>`;

  /** HTML de una tarjeta de reporte (todo el texto del usuario va escapado). */
  function tarjeta(r) {
    const cat = CATEGORIAS[r.categoria] || CATEGORIAS.servicios;
    const resumen = r.descripcion.length > 110 ? r.descripcion.slice(0, 107) + '…' : r.descripcion;
    const apoyado = yaApoyado(r.id);
    return `
    <div class="col-md-6 col-xl-4">
      <article class="card card-reporte h-100" id="${esc(r.id)}">
        ${r.foto ? `<img src="${esc(r.foto)}" class="card-img-top" alt="Foto del reporte">` : ''}
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <span class="small text-muted"><i class="bi ${cat.icono}"></i> ${cat.label}</span>
            ${badge(r.estado)}
          </div>
          <h3 class="h6 fw-bold">${esc(r.titulo)}</h3>
          <p class="small text-muted mb-3">${esc(resumen)}</p>
          <div class="mt-auto small text-muted">
            <i class="bi bi-geo-alt"></i> ${esc(r.barrio)} · <i class="bi bi-calendar3"></i> ${fecha(r.fecha)}
          </div>
          <div class="d-flex justify-content-between align-items-center mt-3">
            <code class="small">${esc(r.id)}</code>
            <button type="button" class="btn btn-sm btn-outline-verde btn-apoyar ${apoyado ? 'active' : ''}"
                    data-id="${esc(r.id)}" ${apoyado ? 'disabled' : ''} aria-label="Apoyar este reporte">
              <i class="bi bi-hand-thumbs-up"></i> <span>${r.apoyos}</span>
            </button>
          </div>
        </div>
      </article>
    </div>`;
  }

  /** Activa los botones "Apoyar" dentro de un contenedor (delegación de eventos). */
  function activarApoyos(contenedor) {
    contenedor.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-apoyar');
      if (!btn) return;
      const total = apoyar(btn.dataset.id);
      if (total !== null) {
        btn.querySelector('span').textContent = total;
        btn.classList.add('active'); btn.disabled = true;
      }
    });
  }

  /* ---------- Layout: navbar y footer iguales en todas las páginas ---------- */
  function montarLayout() {
    const b = document.body.dataset.base || '';        // '../' dentro de /admin
    const pagina = document.body.dataset.pagina || '';
    const enlace = (id, href, texto, icono) =>
      `<li class="nav-item"><a class="nav-link ${pagina === id ? 'active' : ''}" href="${b}${href}"
        ${pagina === id ? 'aria-current="page"' : ''}><i class="bi ${icono}"></i> ${texto}</a></li>`;

    const nav = document.getElementById('navbar-mp');
    if (nav) nav.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark bg-mp sticky-top shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" href="${b}index.html">
          <i class="bi bi-geo-alt-fill text-warning fs-4"></i> Mosquera Participa
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal"
                aria-controls="menuPrincipal" aria-expanded="false" aria-label="Abrir menú">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menuPrincipal">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            ${enlace('inicio', 'index.html', 'Inicio', 'bi-house')}
            ${enlace('reportes', 'reportes.html', 'Reportes', 'bi-list-check')}
            ${enlace('admin', 'admin/dashboard.html', 'Administración', 'bi-speedometer2')}
            <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
              <a class="btn btn-mp" href="${b}crear-reporte.html"><i class="bi bi-plus-circle"></i> Reportar problema</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>`;

    const pie = document.getElementById('footer-mp');
    if (pie) pie.innerHTML = `
    <div class="footer-mp mt-5 py-4">
      <div class="container d-flex flex-column flex-md-row justify-content-between gap-2 small">
        <span><strong>Mosquera Participa</strong> · Gobierno digital y participación ciudadana</span>
        <span>
          <a href="${b}index.html">Inicio</a> ·
          <a href="${b}reportes.html">Reportes</a> ·
          <a href="${b}crear-reporte.html">Reportar</a>
          · Proyecto formativo SENA · Mosquera, Cundinamarca
        </span>
      </div>
    </div>`;
  }

  document.addEventListener('DOMContentLoaded', montarLayout);

  return { ESTADOS, CATEGORIAS, BARRIOS, reportes, agregar, cambiarEstado, eliminar, reiniciar,
           apoyar, conteos, esc, fecha, badge, tarjeta, activarApoyos };
})();
