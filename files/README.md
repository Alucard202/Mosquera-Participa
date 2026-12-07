# Mosquera Participa – Front-end

Evidencia **GA7-220501096-AA4-EV03: Codificar el front-end utilizando framework** (SENA).
Plataforma web de participación ciudadana para el municipio de Mosquera (Cundinamarca, Colombia):
mapa interactivo, reportes georreferenciados, seguimiento de estados y panel administrativo.

## Tecnologías
HTML5 · CSS3 · JavaScript (ES6) · Bootstrap 5.3 · Bootstrap Icons · Leaflet.js 1.9 (todo por CDN, no requiere instalación).

## Estructura
```
mosquera-participa-frontend/
├── index.html            Inicio: resumen, mapa interactivo y últimos reportes
├── reportes.html         Listado con filtros (estado, categoría, búsqueda) y apoyo ciudadano
├── crear-reporte.html    Formulario: título, descripción, categoría, barrio, ubicación en mapa y foto
├── admin/dashboard.html  Panel admin: estadísticas, cambio de estado y eliminación
├── css/estilos.css      Estilos y paleta institucional
├── js/app.js            Datos, localStorage, navbar/footer compartidos, tarjetas
├── js/mapa.js           Funciones de Leaflet (mapa, pines por estado, selector de ubicación)
└── img/                 Imágenes del proyecto
```

## Cómo ejecutarlo
1. Descarga o clona el repositorio.
2. Abre `index.html` en el navegador (se necesita internet para cargar Bootstrap, Leaflet y el mapa).
   - Opcional: con VS Code, extensión *Live Server* → clic derecho en `index.html` → *Open with Live Server*.
3. Navega con el menú superior. Para el panel: **Administración** →
   usuario `admin@mosquera.gov.co`, contraseña `admin123` (demo).

## Qué funciona
- Navbar y footer consistentes en todas las páginas (responsive, menú hamburguesa en móvil).
- Mapa con pines por estado (naranja = Pendiente, azul = En revisión, verde = Resuelto) y filtros.
- Crear reporte con validación, ubicación por clic/arrastre o GPS, foto con vista previa y código único (MP-2026-XXXX).
- Listado con filtros combinables y botón "Apoyar" (un apoyo por dispositivo).
- Panel admin: KPIs, reportes por categoría y barrio, cambiar estado, eliminar y restaurar datos.

## Alcance y limitaciones
Es un **front-end**: los datos se guardan en el `localStorage` del navegador y el login del panel es simulado.
Los reportes de ejemplo y las coordenadas de los barrios son aproximados y de demostración.
En la siguiente fase se conectará con el back-end (Java + JDBC + MySQL / MongoDB) para persistencia real y autenticación segura.

## Repositorio
Enlace del repositorio: _pega aquí la URL de GitHub/GitLab_

## Control de versiones sugerido
```bash
git init
git add .
git commit -m "feat: front-end inicial de Mosquera Participa (Bootstrap 5 + Leaflet)"
git branch -M main
git remote add origin <URL_DEL_REPOSITORIO>
git push -u origin main
```
