# Guía de Instalación Rápida

## Requisitos Previos

- Node.js 20.x o superior
- npm 10.x o superior
- Backend corriendo en http://localhost:3000

## Pasos de Instalación

### 1. Instalar dependencias

```bash
cd nextjs-simple-frontend
npm install
```

### 2. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

El archivo ya contiene la configuración correcta:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Importante**: Asegúrate de que el backend esté corriendo en el puerto 3000.

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

El frontend estará disponible en http://localhost:3000

## Verificar la Instalación

1. Abre http://localhost:3000 en tu navegador
2. Serás redirigido automáticamente a `/login`
3. Usa las credenciales de prueba:
   - Admin: `admin@example.com` / `admin123`
   - User: `user@example.com` / `user123`
4. Deberías ver el dashboard después del login

## Problemas Comunes

### Error de conexión al backend

Verifica que el backend esté corriendo:
```bash
# En el directorio del backend
npm run start:dev
```

### Puerto 3000 ya en uso

Si el puerto 3000 está en uso por el backend, el frontend debería iniciar automáticamente en el puerto 3001. Si no, puedes especificarlo:

```bash
npm run dev -- -p 3001
```

Y actualiza el `.env` del backend para que apunte al nuevo puerto si es necesario.

### Errores de TypeScript

Asegúrate de tener instaladas todas las dependencias:

```bash
npm install
```

## Siguiente Paso

Una vez que la instalación esté completa y verificada, consulta el [README.md](./README.md) para más información sobre el uso y características de la aplicación.
