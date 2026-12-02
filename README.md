# mi-saas-react

Aplicación React + Vite con un chat conectado a Groq a través de un backend Node/Express. El frontend se sirve con Nginx y el backend actúa como proxy seguro para la API de Groq.

## Stack

- **Frontend**: React 19, Vite, Nginx (producción)
- **Backend**: Node.js 20, Express, CORS, rate limiting
- **IA**: Groq Chat Completions API (`openai/gpt-oss-20b`)
- **Deploy**: Docker Compose

## Estructura

```text
.
├── backend/                 # API Express /api/chat
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── src/                     # Frontend React
├── Dockerfile.frontend      # Build Vite + Nginx
├── docker-compose.yml
├── nginx.conf               # SPA + proxy /api -> backend:3001
├── .env.example
└── README.md
```

## Requisitos

- Docker
- Docker Compose v2
- Una API key de [Groq](https://console.groq.com/)

## Configuración

1. Clona el repositorio y entra en la carpeta:

   ```bash
   git clone https://github.com/Raftxo/mi-saas-react.git
   cd mi-saas-react
   ```

2. Crea tu archivo `.env` a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

3. Edita `.env`:

   ```env
   GROQ_API_KEY=tu_clave_de_groq
   FRONTEND_ORIGIN=http://tu-dominio-o-ip
   ```

   - `GROQ_API_KEY`: clave privada de Groq. **No la subas a GitHub**.
   - `FRONTEND_ORIGIN`: origen permitido por CORS. En local puede ser `http://localhost`.

## Ejecutar con Docker

Levantar la aplicación:

```bash
docker compose up -d --build
```

Ver estado:

```bash
docker compose ps
```

Ver logs:

```bash
docker compose logs -f
```

Detener:

```bash
docker compose down
```

La app queda disponible en `http://localhost` (o en el puerto 80 del servidor).

## Desarrollo local (sin Docker)

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
GROQ_API_KEY=tu_clave FRONTEND_ORIGIN=http://localhost:5173 node server.js
```

> En desarrollo, configura el proxy de Vite o ajusta la URL del fetch si frontend y backend corren en puertos distintos.

## API

### `POST /api/chat`

Request:

```json
{
  "prompt": "¿Qué es React?"
}
```

Response exitosa:

```json
{
  "text": "Respuesta generada por el modelo..."
}
```

El backend valida el prompt, aplica rate limit, timeout y no expone la API key al navegador.

## Despliegue en OCI / VM

1. Instalar Docker y Docker Compose en la VM.
2. Abrir puertos 80/443 en Security List/NSG y firewall del sistema.
3. Copiar el proyecto y crear `.env` con valores reales.
4. Ejecutar `docker compose up -d --build`.
5. Para producción con dominio, agregar TLS con un reverse proxy (Caddy/Traefik/Nginx + Certbot).

## Seguridad

- No commitear `.env`.
- Rotar la `GROQ_API_KEY` si se expone accidentalmente.
- Mantener `FRONTEND_ORIGIN` con el origen real en producción.
- Revisar rate limits y logs antes de exponer públicamente.
