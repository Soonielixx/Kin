# K'IN · Cosmética Dermatológica Orgánica

> *"Tu piel es el reflejo del sol que llevas dentro."*

Prototipo funcional (SPA) para **K'IN**, marca mexicana de dermocosmética orgánica de inspiración maya.
Funciona 100 % en el navegador: toda la información (escaneos, carrito, pedidos, inventario, notas médicas) se guarda en `localStorage`, sin backend.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | React 18 + Vite 5 + TypeScript (strict) |
| Router | `HashRouter` de React Router 6 (URLs `#/ruta`, equivalente a `useHash: true`) |
| Estilos | Tailwind CSS 3 con la paleta del manual de marca |
| Gráficas | Chart.js 4 + react-chartjs-2 |
| Iconos | Lucide (`lucide-react`) + SVG propios (isotipo, hojas botánicas, malla facial) + fotografías oficiales de producto |
| Tipografía | Cormorant Garamond (serif) + Plus Jakarta Sans (Google Fonts) |

## Perfiles de acceso (demo)

Al entrar se muestra la pantalla de inicio de sesión. Puedes usar los botones de acceso rápido o escribir las credenciales:

| Perfil | Usuario | Contraseña | Acceso |
|---|---|---|---|
| **Cliente**: Sofía Mendoza | `cliente@kin.mx` | `1234` | Escáner Diario, Mi Rutina (tienda y carrito), Portal Médico en **solo lectura** |
| **Administrador**: Admin K'IN | `admin@kin.mx` | `admin` | Todo lo anterior + **Ventas & Admin**, edición de recetas y gestión de inventario |

- La sesión se guarda en `localStorage` (`kin-session-v1`) y sobrevive a recargas.
- El menú del avatar (arriba a la derecha) muestra el rol activo y permite **cambiar de perfil con un clic**, iniciar sesión con otra cuenta o **cerrar sesión**.
- Para el Cliente, la pestaña *Ventas & Admin* está oculta y la ruta `#/admin` muestra "Acceso restringido".

> ⚠️ La autenticación es **simulada** en el navegador (las credenciales están en el código). Sirve para demostraciones, no protege datos reales.

## Gestión de inventario

En **Ventas & Admin → Registro de Ventas e Inventario** (sólo Admin):

- **Píldoras de stock**: cada producto muestra sus unidades y un punto de estado: **Óptimo** (verde, > 10 u.), **Bajo** (dorado, 1–10 u.) y **Agotado** (terracota, 0 u.).
- Al hacer clic en una píldora o en el badge de *Estado de Stock* de la tabla se abre el editor:
  - **Óptimo**: reabastece a 25 unidades. **Agotado**: pone el stock en 0. Ambos se aplican al instante.
  - **− / +** o escribir la cantidad, y después **Guardar**.
- **Conexión con la tienda:** un producto agotado aparece en *Mi Rutina* con la etiqueta **Agotado** y el botón deshabilitado. Si el stock baja por debajo de lo que hay en el carrito, el carrito se ajusta solo.
- **Al comprar**, se descuentan las unidades. Si un producto llega a 0, pasa a *Agotado* en la tienda y en el panel.
- **Demo en dos pestañas:** abre el sitio en dos pestañas del mismo navegador (por ejemplo, Admin en una y Cliente en otra). Los cambios de inventario y los pedidos se reflejan al instante en la otra pestaña, gracias al evento `storage`. La sesión de cada pestaña se conserva hasta recargarla.

## Vistas

1. **Escáner Diario** (`#/escaner`): usa la cámara real con `getUserMedia`. Si se niega el permiso, no hay cámara o el sitio no está en HTTPS, cambia solo a **modo simulación**. El overlay biométrico incluye esquinas doradas, malla nodal, láser animado y barra de progreso. Al terminar el escaneo de 3 s se captura una foto y se generan las métricas. *Guardar y Ver Rutina* guarda el escaneo en el historial y te lleva a la rutina.
2. **Mi Rutina** (`#/rutina`): un recomendador por reglas elige 3 productos según el último diagnóstico y descarta los agotados. Tiene carrito con cantidades, subtotal y *Confirmar Pedido*, que descuenta inventario y registra la venta.
3. **Portal Médico** (`#/medico`): gráfica de 30 días (barrera e hidratación) que se actualiza con cada escaneo, anillo de constancia de rutina, galería de escaneos y receta editable por el dermatólogo.
4. **Ventas & Admin** (`#/admin`): KPIs dinámicos (ingresos, rutinas vendidas, producto estrella), barras semanales agrupadas, tabla con búsqueda, badges de stock en tiempo real y exportación a CSV.

En el footer está **"Restablecer datos de demostración"**, que restaura los datos semilla (catálogo, stock, ventas, escaneos y notas). La sesión activa no se cierra.

## Correr en local

Requisitos: **Node.js 18+** (se recomienda 20).

```bash
npm install
npm run dev        # http://localhost:5173
```

Build de producción y vista previa:

```bash
npm run build      # genera /dist
npm run preview    # http://localhost:4173
```

> La cámara sólo funciona en `localhost` o en HTTPS (GitHub Pages ya usa HTTPS). En otros orígenes la demo entra en modo simulación automáticamente.

## Publicar en GitHub Pages

`vite.config.ts` usa `base: './'` y el router usa hash, así que el sitio funciona en cualquier ruta (`https://<usuario>.github.io/<repo>/`) sin configurar nada más y sin errores 404 al recargar.

### Opción A — GitHub Actions (recomendada)

El workflow ya viene incluido en `.github/workflows/deploy.yml`.

```bash
git init
git add .
git commit -m "K'IN: prototipo inicial"
git branch -M main
git remote add origin https://github.com/<usuario>/<repo>.git
git push -u origin main
```

Después, en GitHub ve a **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Cada `push` a `main` publica automáticamente. La URL aparece en la pestaña **Actions** y en **Settings → Pages**.

### Opción B — rama `gh-pages` desde tu máquina

```bash
npm run deploy     # build + publica /dist en la rama gh-pages
```

Luego, en **Settings → Pages**, elige **Source: Deploy from a branch → `gh-pages` / root**.

## Estructura

```
src/
├── App.tsx                 # HashRouter + layout
├── main.tsx
├── index.css               # Tailwind + estilos base
├── components/
│   ├── Brand.tsx           # Isotipo K'IN, logotipo, ornamentos botánicos
│   ├── Layout.tsx          # Header fijo (pestañas según rol + menú de perfil) y Footer (reset)
│   ├── LoginScreen.tsx     # Pantalla/modal de inicio de sesión
│   ├── StockDialog.tsx     # Editor de inventario (Óptimo/Agotado, − / +)
│   ├── MeshOverlay.tsx     # Malla facial y esquinas del visor
│   ├── ProductArt.tsx      # Fotos de producto (src/assets/products/*.webp)
│   ├── Toast.tsx           # Notificaciones
│   └── ui.tsx              # Card, Button, RingGauge, SemiGauge, Badge
├── lib/
│   ├── seed.ts             # Datos de demostración iniciales
│   ├── storage.ts          # Persistencia en localStorage (con límite de cuota)
│   ├── recommender.ts      # Reglas de recomendación de rutina
│   ├── charts.ts           # Registro y tema de Chart.js
│   ├── faceArt.ts          # Silueta facial para el modo simulación
│   ├── auth.ts             # Usuarios demo y persistencia de sesión
│   ├── types.ts / utils.ts
├── store/
│   ├── AppStore.tsx        # Estado global, acciones de negocio, setStock y sync entre pestañas
│   └── AuthStore.tsx       # Sesión simulada (login, cambio de perfil, logout)
└── pages/                  # Scanner, Routine, Medical, Admin
```

## Notas de la demo

- Clave de almacenamiento: `kin-demo-state-v1` (con número de versión interno). Se guardan hasta 24 escaneos y las fotos se comprimen a JPEG de 320 px para no exceder la cuota del navegador.
- Catálogo: Crema Facial Hidratante (50 ml), Desmaquillante Bifásico (120 ml), Jabón Líquido Cuidado Suave (250 ml), Jabón en Barra Artesanal y Crema Corporal Hidratante (200 ml). Precios, stock y descripciones se editan en `src/lib/seed.ts`.
- Las fotos están en `src/assets/products/` (WebP de 640 px, ~10 KB cada una). Para cambiar una, reemplaza el archivo con el mismo nombre.
- La *Crema Corporal* empieza **agotada** (stock 0) y el *Jabón en Barra* con stock **bajo**, para mostrar los tres estados de inventario. Si un producto recomendado se agota, su tarjeta se sigue mostrando, pero bloqueada. El recomendador incluye un solo limpiador por rutina.
- Si cambias el catálogo, sube `STATE_VERSION` en `seed.ts` para que los navegadores con datos viejos se reinicien solos.
- Los pedidos confirmados se suman a *Ingresos del Mes*, *Rutinas Vendidas*, unidades del *Producto Estrella* y a la barra del día actual en *Ventas Semanales*.
- Las métricas del escáner son simuladas (hidratación 65–88 %, luminosidad 70–92 %, sensibilidad Baja/Media). No es un dispositivo médico.
