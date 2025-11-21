# Guía de Instalación Rápida

## Requisitos Previos

- Node.js 20.x o superior
- PostgreSQL 15.x o superior
- npm 10.x o superior

## Pasos de Instalación

### 1. Instalar dependencias

```bash
cd nestjs-simple-backend
npm install
```

### 2. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

**Importante**: Asegúrate de tener PostgreSQL corriendo y actualiza la `DATABASE_URL` en el archivo `.env` si es necesario.

### 3. Generar cliente de Prisma

```bash
npm run prisma:generate
```

### 4. Ejecutar migraciones de base de datos

```bash
npm run prisma:migrate
```

Esto creará la base de datos y las tablas necesarias.

### 5. (Opcional) Poblar la base de datos con datos de ejemplo

```bash
npm run prisma:seed
```

Esto creará:
- Usuario admin: `admin@example.com` / `admin123`
- Usuario regular: `user@example.com` / `user123`
- 3 productos de ejemplo

### 6. Iniciar el servidor de desarrollo

```bash
npm run start:dev
```

El servidor estará disponible en:
- API: http://localhost:3000
- Documentación Swagger: http://localhost:3000/api

## Verificar la Instalación

1. Abre http://localhost:3000/api en tu navegador
2. Deberías ver la documentación Swagger
3. Prueba el endpoint POST `/auth/login` con:
   ```json
   {
     "email": "admin@example.com",
     "password": "admin123"
   }
   ```
4. Copia el `access_token` de la respuesta
5. Haz clic en el botón "Authorize" en Swagger
6. Pega el token y ahora podrás probar los endpoints protegidos

## Problemas Comunes

### Error de conexión a PostgreSQL

Verifica que PostgreSQL esté corriendo:
```bash
# En Windows con servicios
services.msc
# Busca "PostgreSQL" y asegúrate que esté corriendo
```

### Puerto 3000 ya en uso

Cambia el puerto en el archivo `.env`:
```
PORT=3001
```

### Error al generar cliente de Prisma

Asegúrate de que la `DATABASE_URL` en `.env` sea correcta y PostgreSQL esté accesible.

## Siguiente Paso

Una vez que la instalación esté completa y verificada, consulta el [README.md](./README.md) para más información sobre el uso de la API.
