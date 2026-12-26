# Pokédex · React + PokéAPI

Aplicación web para consultar Pokémon, tipos y habilidades con [PokéAPI v2](https://pokeapi.co/docs/v2), con un historial de búsquedas propio guardado en base de datos.

- **Sitio publicado:** `https://<usuario>.github.io/<repositorio>/`
- **Front-End:** React 19, TypeScript, Vite, React Router, TanStack Query, Zod y CSS propio.
- **Backend:** NestJS 12, TypeScript, TypeORM con migraciones, SQLite y contrato OpenAPI.

## Requerimientos

| N.º | Requerimiento | Dónde verlo |
|---|---|---|
| 1 | Buscar por nombre exacto y filtrar por tipo | Inicio, `/` |
| 2 | Habilidades de un Pokémon | `/pokemon/pikachu` |
| 3 | Imagen, tipos y estadísticas base | `/pokemon/pikachu` |
| 4 | Listado paginado de habilidades | `/habilidades` |
| 5 | Habilidad por ID, con ID inexistente | `/habilidades/65`, `/habilidades/99999` |
| 6 | Búsquedas de todos los usuarios | `/historial` |
| 7 | Búsquedas de un usuario | `/historial?user=ash` (username, correo o ID) |

## Arquitectura de la solución

Es un monorepo con dos aplicaciones independientes: un Front-End estático y una API que guarda el historial. El navegador consulta PokéAPI directamente; el backend solo gestiona las búsquedas.

```mermaid
flowchart LR
  usuario([Usuario]) --> spa

  subgraph navegador [Navegador]
    spa["Front-End<br/>React + TanStack Query"]
    local[("localStorage<br/>usuario e historial de demostración")]
  end

  subgraph servidor [Backend local]
    api["API REST<br/>NestJS, puerto 4000"]
    db[("SQLite<br/>users, searches")]
  end

  pages["GitHub Pages"] -. "sirve los archivos" .-> spa
  spa -- "Pokémon, tipos y habilidades" --> pokeapi["PokéAPI v2"]
  spa -- "historial de búsquedas" --> api
  spa <--> local
  api --> db
```

### Qué ocurre al buscar

```mermaid
sequenceDiagram
  actor U as Usuario
  participant F as Front-End
  participant P as PokéAPI
  participant B as Backend
  participant D as SQLite

  U->>F: Envía nombre y tipo
  F->>F: Guarda los filtros en la URL
  par Resultados
    F->>P: GET /pokemon/{nombre}
    P-->>F: Datos, o 404 = sin resultados
  and Registro
    F->>B: POST /api/searches
    B->>D: Crea el usuario si falta y guarda la búsqueda
    B-->>F: 201, o aviso si falla
  end
  F-->>U: Tarjetas de Pokémon
```

El registro no bloquea la búsqueda: si el backend no responde, los resultados se muestran igual, con un aviso.

### Capas

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Páginas | `frontend/src/pages` | Una por ruta. Leen los filtros de la URL y componen la vista |
| Componentes | `frontend/src/components` | Interfaz reutilizable, agrupada por tema; los genéricos están en `ui` |
| Hooks | `frontend/src/hooks` | Consultas, caché y registro de búsquedas |
| Contexto | `frontend/src/context` | Usuario identificado y repositorio de historial en uso |
| Servicios | `frontend/src/services` | Únicos que hacen peticiones. Traducen los fallos a errores propios |
| Modelos | `frontend/src/models` | Tipos y esquemas Zod que validan los datos externos |
| Controladores | `backend/src/*/*.controller.ts` | Rutas, entrada, códigos de estado y documentación |
| Servicios | `backend/src/*/*.service.ts` | Reglas de negocio y transacciones |
| Repositorios | `backend/src/*/*.repository.ts` | Únicos que consultan la base de datos |
| Contrato | `backend/src/*/dto` | Forma y validación de lo que entra y sale por HTTP |
| Entidades | `backend/src/*/entities` | Forma de las tablas. Nunca salen por HTTP |
| Común | `backend/src/common` | Validación y formato único de los errores |
| Base de datos | `backend/src/database` | Conexión, migraciones y datos iniciales |

### Módulos del backend

```mermaid
flowchart LR
  http([Petición HTTP]) --> sc[SearchesController]
  http --> uc[UsersController]
  http --> hc[HealthController]

  subgraph searches [SearchesModule]
    sc --> ss[SearchesService] --> sr[SearchesRepository]
  end

  subgraph users [UsersModule]
    uc --> us[UsersService] --> ur[UsersRepository]
  end

  ss -- "busca o crea al usuario" --> us
  sr --> orm["TypeORM"]
  ur --> orm
  orm --> db[(SQLite)]
```

Las dependencias van siempre de controlador a servicio y de servicio a repositorio. Un módulo solo usa el servicio de otro, nunca su repositorio.

El historial tiene dos implementaciones con la misma interfaz, una contra la API y otra en `localStorage`, y [`createHistoryRepository.ts`](frontend/src/services/history/createHistoryRepository.ts) elige cuál usar. Así, las páginas no saben de dónde vienen los datos.

### Estructura

```text
.
├── .github/workflows/deploy.yml   Comprobaciones y publicación en GitHub Pages
├── backend/
│   ├── openapi.json               Contrato HTTP exportado
│   ├── src/
│   │   ├── searches/              Historial de búsquedas
│   │   ├── users/                 Usuarios
│   │   ├── health/                Estado del servicio
│   │   ├── database/              Conexión, migraciones y datos iniciales
│   │   ├── common/                Validación y errores
│   │   └── config/                Variables de ambiente
│   └── test/                      Tests por HTTP, de migraciones y del contrato
├── docs/capturas/                 Evidencia de funcionamiento
└── frontend/
    ├── public/
    └── src/                       Páginas, componentes, hooks, servicios y tests
```

## Cómo levantar el proyecto

### 1. Requisitos

- **Node.js 22.18 o superior**, que incluye npm. Compruébalo con `node -v`.
- Conexión a internet, para consultar PokéAPI.
- Los puertos **4000** y **5173** libres.

No hace falta instalar una base de datos: SQLite se instala con `npm install`.

### 2. Obtener el código

```bash
git clone https://github.com/<usuario>/<repositorio>.git
cd <repositorio>
```

### 3. Levantar el backend

```bash
cd backend
npm install
npm run db:seed   # aplica las migraciones y carga los datos de ejemplo
npm start         # compila y arranca
```

La última línea debe ser `API en http://localhost:4000`. Para comprobarlo:

- <http://localhost:4000/api/health> responde `{"status":"ok"}`.
- <http://localhost:4000/api/docs> muestra la documentación y permite probar la API.

Para desarrollar, usa `npm run dev`: recompila y reinicia al guardar.

### 4. Levantar la página

Deja el backend abierto y, **en otra terminal**, desde la raíz del proyecto:

```bash
cd frontend
npm install
npm run dev
```

Abre <http://localhost:5173>. No hay que configurar nada: en desarrollo, la página ya apunta al puerto 4000.

### 5. Comprobar que todo funciona

1. En **Inicio**, busca `pikachu`.
2. Abre **Historial**: tu búsqueda aparece la primera, con el usuario `invitado`.
3. Filtra por `ash` para ver solo las búsquedas de ese usuario de ejemplo.

Para detener cada servidor, pulsa `Ctrl + C` en su terminal. El historial se conserva.

### Versión compilada

Para probar en local lo mismo que se publica, desde `frontend`:

```bash
npm run build
npm run preview
```

Se abre en <http://localhost:4173> en modo demostración, sin backend. Para conectarla al backend local, compila con `VITE_API_URL=http://localhost:4000` en `frontend/.env`.

### Problemas frecuentes

| Síntoma | Solución |
|---|---|
| `npm install` avisa de `EBADENGINE`, o falla `better-sqlite3` | Actualiza Node.js a la versión 22.18 o superior |
| `NODE_MODULE_VERSION` al arrancar | Cambiaste de versión de Node.js. Borra `backend/node_modules` y repite `npm install` |
| `EADDRINUSE` en el puerto 4000 | Cierra el programa que lo usa, o cambia `PORT` en `backend/.env` y pon la nueva dirección en `VITE_API_URL`, en `frontend/.env` |
| «No se pudo cargar el historial» | Comprueba que el backend sigue abierto. Si Vite usó otro puerto, como 5174, añade ese origen a `CORS_ORIGINS` en `backend/.env` y reinicia el backend |

## Variables de ambiente

Todas son opcionales. Para cambiarlas, copia `.env.example` a `.env` en la carpeta correspondiente.

| Carpeta | Variable | Valor por defecto | Uso |
|---|---|---|---|
| `backend` | `PORT` | `4000` | Puerto de la API |
| `backend` | `DATABASE_PATH` | `data/pokedex.db` | Archivo SQLite |
| `backend` | `CORS_ORIGINS` | `http://localhost:5173,http://localhost:4173` | Orígenes autorizados, separados por comas |
| `frontend` | `VITE_API_URL` | `http://localhost:4000` en desarrollo | URL del backend. Si falta al compilar para producción, el historial usa el modo demostración |
| `frontend` | `VITE_BASE_PATH` | `/` | Ruta base del sitio. La define el workflow; en local se pasa por la terminal, no por `.env` |

## Base de datos

```mermaid
erDiagram
  users ||--o{ searches : realiza
  users {
    INTEGER id PK
    TEXT username UK "sin distinguir mayúsculas"
    TEXT email UK "opcional"
    TEXT created_at
  }
  searches {
    INTEGER id PK
    INTEGER user_id FK
    TEXT term
    TEXT type_filter "opcional"
    TEXT created_at
  }
```

Un usuario (`users`) tiene muchas búsquedas (`searches`). Cada búsqueda guarda el término, el tipo filtrado y la fecha en UTC. Hay índices para el historial global y para el de cada usuario.

| Comando (en `backend`) | Efecto |
|---|---|
| `npm run db:seed` | Aplica las migraciones pendientes y carga [los datos de ejemplo](backend/src/database/seeds/example-data.ts): 3 usuarios y 8 búsquedas. Se puede repetir sin duplicarlos |
| `npm run db:reset` | **Borra todos los datos** y vuelve a cargar los de ejemplo |
| `npm run migration:run` | Aplica las migraciones pendientes |
| `npm run migration:show` | Muestra qué migraciones están aplicadas |
| `npm run migration:generate -- <Nombre>` | Crea una migración con los cambios de las entidades. Hay que revisarla y añadirla a [`typeorm.options.ts`](backend/src/database/typeorm.options.ts) |
| `npm run migration:revert` | Deshace la última. Con una sola migración, **borra las tablas y sus datos** |

El esquema solo cambia mediante [migraciones](backend/src/database/migrations); la sincronización automática de TypeORM está desactivada. `npm start` aplica las pendientes al arrancar.

## API

| Método y ruta | Descripción |
|---|---|
| `GET /api/searches?user=&page=&pageSize=` | Historial, del más reciente al más antiguo. Sin `user`, el de todos |
| `POST /api/searches` | Registra `{ username, email?, term, typeFilter? }` |
| `GET /api/users` | Usuarios con su número de búsquedas |
| `GET /api/health` | Estado del servicio |

Los errores responden `{ "error": { "code", "message" } }`, con el código `VALIDATION`, `NOT_FOUND`, `TOO_LARGE` o `SERVER`.

El contrato completo está en [`openapi.json`](backend/openapi.json) y, con el backend abierto, en <http://localhost:4000/api/docs>. Se genera desde el código con `npm run openapi:export`, y un test falla si el archivo queda desactualizado.

## Despliegue en GitHub Pages

El workflow [`deploy.yml`](.github/workflows/deploy.yml) tiene tres trabajos:

| Trabajo | Qué hace | Cuándo |
|---|---|---|
| Backend | Tipos, lint, tests con cobertura mínima, contrato OpenAPI y compilación | Push a `main`, pull request o ejecución manual |
| Front-End | Lint, tests, tipos y compilación con la ruta base del repositorio | Push a `main`, pull request o ejecución manual |
| Publicar | Despliega en Pages y comprueba que el sitio responde | Solo desde `main`, si los otros dos pasan |

Para activarlo:

1. En el repositorio, abre **Settings → Pages** y elige **GitHub Actions** como origen. Hazlo antes del primer despliegue, o el trabajo «Publicar» fallará.
2. Haz push a `main`, o lánzalo a mano desde la pestaña **Actions**.

**El sitio publicado no incluye el backend**, porque Pages solo sirve contenido estático. Sin backend, el historial funciona en **modo demostración**: guarda los datos en el navegador y lo avisa en pantalla. Para ver el historial compartido entre usuarios, ejecuta el proyecto en local.

Para conectarlo a un backend publicado con HTTPS, crea la variable de Actions `VITE_API_URL` con su URL, añade `https://<usuario>.github.io` a `CORS_ORIGINS` en ese backend y vuelve a lanzar el workflow.

## Pruebas realizadas

| Carpeta | Comando | Resultado |
|---|---|---|
| `backend` | `npm test` | 107 tests correctos: servicios, API por HTTP, migraciones y contrato. Cobertura: 99 % de líneas y 85 % de ramas, con un mínimo obligatorio del 80 % |
| `backend` | `npm run typecheck` | Sin errores |
| `backend` | `npm run lint` | Sin errores ni avisos |
| `frontend` | `npm test -- --run` | 109 tests correctos, con las peticiones simuladas. Cobertura medida: 97 % de líneas y 92 % de ramas |
| `frontend` | `npm run typecheck` | Sin errores |
| `frontend` | `npm run lint` | Sin errores ni avisos |
| `frontend` | `npm run duplicates` | Sin código duplicado |

Además se probó la versión compilada en Chromium con PokéAPI y el backend reales:

- 16 direcciones a 360, 768 y 1280 px, sin desplazamiento horizontal. Incluyen resultados vacíos, ID inexistente, ID no válido y página fuera de rango.
- Flujo completo: buscar como invitado, identificarse, combinar filtros, paginar, recargar y filtrar el historial por correo.
- Backend detenido: la búsqueda sigue funcionando con un aviso, y el historial muestra un error que se recupera al reintentar.
- Modo demostración, sin ninguna llamada al backend.

- Inicio, detalle de Pokémon, habilidades y páginas de error también en Firefox y WebKit, el motor de Safari, a 360 y 1280 px.

No se ha probado con lectores de pantalla ni en dispositivos físicos.

## Capturas

| Inicio | Detalle |
|---|---|
| ![Listado de Pokémon con buscador y filtro por tipo](docs/capturas/inicio.png) | ![Detalle de Pikachu con estadísticas y habilidades](docs/capturas/pokemon.png) |

| Habilidades | ID inexistente |
|---|---|
| ![Listado paginado de habilidades](docs/capturas/habilidades.png) | ![Mensaje de habilidad no encontrada](docs/capturas/habilidad404.png) |

| Historial global | Historial de un usuario |
|---|---|
| ![Historial de todos los usuarios](docs/capturas/historial.png) | ![Historial filtrado por ash](docs/capturas/historialAsh.png) |

| Inicio en móvil | Historial en móvil |
|---|---|
| ![Inicio a 360 px](docs/capturas/inicio-movil.png) | ![Historial a 360 px](docs/capturas/historial-movil.png) |

## Decisiones técnicas

- **Diseño con colores planos.** La base es neutra, con un solo acento rojo, y el color lo aporta el tipo de cada Pokémon. El enunciado mostraba la cabecera en lila como referencia; se conserva su composición, no el color.
- **Filtros y página en la URL.** Las búsquedas se pueden compartir y el botón Atrás funciona.
- **Carga controlada.** Solo se piden los detalles de los Pokémon de la página visible, y TanStack Query guarda las respuestas en caché.
- **Datos externos validados.** Zod comprueba las respuestas de PokéAPI y del backend antes de usarlas.
- **Se registra al enviar el formulario**, no al recargar ni al paginar. También quedan las búsquedas sin resultados.
- **NestJS por módulos y capas.** Separa HTTP, reglas de negocio y datos, y permite probar cada parte por separado.
- **Contrato, tablas y lógica con tipos distintos.** Un cambio en la base de datos no altera la API sin querer.
- **SQLite sin servidor.** Quien evalúe el proyecto no tiene que instalar ni configurar una base de datos. TypeORM facilita pasar a PostgreSQL.
- **El modo demostración se elige al compilar.** Si el backend configurado falla, se muestra un error en lugar de cambiar a datos locales sin avisar.

## Limitaciones

- No hay autenticación: cada persona escribe su username, así que el historial no prueba quién hizo la búsqueda, y los correos registrados son visibles para todos.
- La búsqueda es por nombre exacto, y algunos Pokémon solo existen en PokéAPI con su forma: `deoxys-normal`, no `deoxys`.
- PokéAPI no ofrece los efectos de las habilidades en español. Se muestran en inglés cuando no hay traducción.
- SQLite usa una sola conexión, así que el backend guarda las búsquedas de una en una. Es suficiente para este uso, no para mucho tráfico.

## Mejoras con más tiempo

- Inicio de sesión y correos ocultos en el historial.
- Backend publicado con PostgreSQL y límite de peticiones.
- Búsqueda parcial con sugerencias de nombres.
- Pruebas de extremo a extremo en el workflow.
