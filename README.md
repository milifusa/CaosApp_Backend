# CaosApp Backend

Backend en Node.js + Express con Firebase Admin (Auth, Firestore, FCM) y OpenAI. Listo para desplegar en Vercel.

## Requisitos
- Node 18+.
- Credenciales de servicio de Firebase (projectId, clientEmail, privateKey).
- (Opcional) `OPENAI_API_KEY` para el endpoint de IA.

## Variables de entorno
Copia `env.example` a `.env` y completa valores:
- `PORT` (opcional, por defecto 3000)
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (escapa saltos de línea con `\\n`)
- `OPENAI_API_KEY` (opcional)

## Instalación y ejecución local
```bash
npm install
npm run dev   # o npm start
```

## Endpoints principales (prefijo `/api`)
- `GET /api/health` healthcheck.
- `POST /api/auth/login` verifica un `idToken` de Firebase y devuelve el perfil.
- `GET /api/auth/me` requiere header `Authorization: Bearer <idToken>`.
- `POST /api/auth/custom-token` crea un custom token para un `uid`.
- `POST /api/auth/revoke` revoca sesiones del usuario autenticado.
- `POST /api/notifications/token` guarda un token FCM para el usuario actual.
- `POST /api/notifications/send` envía push a los tokens guardados del usuario.
- `POST /api/openai/prompt` genera respuesta usando OpenAI (requiere `OPENAI_API_KEY`).

## Despliegue en Vercel
1. Sube el código y en el dashboard de Vercel agrega las variables de entorno anteriores.
2. El archivo `vercel.json` ya enruta todo a `src/index.js` usando `@vercel/node`.
3. Despliega con `vercel --prod` o desde el dashboard.

## Notas
- No subas el JSON del service account; solo usa variables de entorno.
- Configura CORS según tus orígenes de frontend.
- Para producción añade logging estructurado y un linter (ESLint/Prettier).

