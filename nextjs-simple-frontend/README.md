# Next.js Simple Frontend

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript)

Frontend moderno y simplificado con Next.js 15, TailwindCSS y diseño premium. Conecta con el backend NestJS simple.

## 🚀 Características

- ✅ **Next.js 15** con App Router
- ✅ **React 19** última versión
- ✅ **TailwindCSS** para estilos modernos
- ✅ **Autenticación JWT** con el backend
- ✅ **Zustand** para estado global
- ✅ **React Hook Form** para formularios
- ✅ **Diseño moderno** con glassmorphism
- ✅ **Dark mode ready** preparado para modo oscuro
- ✅ **TypeScript** tipado completo
- ✅ **Responsive** diseño adaptable

## 📁 Estructura del Proyecto

```
src/
├── app/                       # App Router de Next.js 15
│   ├── dashboard/             # Dashboard protegido
│   │   ├── layout.tsx         # Layout con sidebar
│   │   ├── page.tsx           # Dashboard home
│   │   ├── users/             # Módulo usuarios
│   │   └── products/          # Módulo productos  
│   ├── login/                 # Página de login
│   ├── layout.tsx             # Layout raíz
│   ├── page.tsx               # Homepage
│   └── globals.css            # Estilos globales
├── components/                # Componentes reutilizables
├── lib/                       # Utilidades
│   ├── auth.ts                # Autenticación
│   ├── utils.ts               # Utilidades generales
│   └── constants.ts           # Constantes
├── middleware.ts              # Middleware para proteger rutas
├── services/                  # Servicios API
│   ├── api.ts                 # Cliente Axios
│   ├── auth.service.ts        # Servicio auth
│   ├── users.service.ts       # Servicio usuarios
│   └── products.service.ts    # Servicio productos
├── store/                     # Zustand stores
│   ├── auth-store.ts          # Estado de autenticación
│   └── ui-store.ts            # Estado de UI
└── types/                     # TypeScript types
    ├── auth.ts                # Tipos de auth
    └── product.ts             # Tipos de productos
```

## 🛠️ Instalación

1. **Instalar dependencias**

```bash
cd nextjs-simple-frontend
npm install
```

2. **Configurar variables de entorno**

```bash
cp .env.example .env
```

Edita `.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

3. **Iniciar el servidor de desarrollo**

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:3000

## 🎯 Uso

### Login

Visita http://localhost:3000/login

**Credenciales de prueba**:
- Admin: `admin@example.com` / `admin123`
- User: `user@example.com` / `user123`

### Dashboard

Después del login, serás redirigido al Dashboard donde puedes:
- Ver tu perfil y rol
- Acceder a la lista de Usuarios
- Acceder a la lista de Productos

### Rutas Protegidas

Todas las rutas bajo `/dashboard` están protegidas y requieren autenticación JWT.

## 🎨 Diseño

El proyecto utiliza un diseño moderno con:

- **Glassmorphism** en la página de login
- **Gradientes** suaves y vibrantes
- **Bordes redondeados** y sombras sutiles
- **Colores HSL** para mejor control del tema
- **Tipografía moderna** con Inter
- **Responsive design** adaptable a todos los dispositivos

### Paleta de Colores

El proyecto está configurado con variables CSS que permiten cambiar fácilmente el tema. Ver `globals.css` para la configuración completa.

## 📦 Tecnologías Principales

- [Next.js 15](https://nextjs.org) - Framework React
- [React 19](https://react.dev) - Librería UI
- [TailwindCSS](https://tailwindcss.com) - Framework CSS
- [Zustand](https://zustand-demo.pmnd.rs/) - Estado global
- [Axios](https://axios-http.com) - Cliente HTTP
- [React Hook Form](https://react-hook-form.com) - Formularios
- [Sonner](https://sonner.emilkowal.ski/) - Toast notifications
- [js-cookie](https://github.com/js-cookie/js-cookie) - Manejo de cookies
- [jwt-decode](https://github.com/auth0/jwt-decode) - Decodificar JWT

## 🔧 Scripts Disponibles

```bash
npm run dev          # Modo desarrollo
npm run build        # Compilar para producción
npm run start        # Modo producción
npm run lint         # Ejecutar ESLint
npm run format       # Formatear código
```

## 🔐 Autenticación

El frontend maneja la autenticación mediante:

1. **Login**: Envía credenciales al backend y recibe JWT
2. **Almacenamiento**: Guarda el token en cookies
3. **Middleware**: Protege rutas del dashboard
4. **Interceptor**: Agrega el token a cada petición
5. **Auto-logout**: Elimina el token si la sesión expira

## 📡 Integración con Backend

El frontend se conecta con el backend en `http://localhost:3000` (configurable en `.env`).

**Endpoints usados**:
- `POST /auth/login` - Iniciar sesión
- `GET /auth/profile` - Obtener perfil
- `GET /users` - Listar usuarios
- `GET /products` - Listar productos

## 🚀 Próximos Pasos

Después de la instalación, puedes:

1. **Explorar el código** - Revisa la estructura modular
2. **Personalizar el diseño** - Edita `globals.css` y componentes
3. **Agregar más funcionalidades** - CRUD completo de usuarios y productos
4. **Implementar dark mode** - Ya está preparado el sistema
5. **Agregar más páginas** - Sigue la estructura del App Router

## 📄 Diferencias vs Proyecto Original

| Característica | Proyecto Original | Proyecto Nuevo |
|----------------|-------------------|----------------|
| **Next.js** | 14 (Pages Router) | **15 (App Router)** |
| **UI Framework** | Material UI (MUI) | **TailwindCSS** |
| **Estado** | Context API | **Zustand** |
| **Storybook** | Sí | **No (eliminado)** |
| **Mapas** | Leaflet | **No (eliminado)** |
| **Charts** | ApexCharts | **No (eliminado)** |
| **Casbin** | Sí (frontend) | **No (solo backend)** |
| **Complejidad** | 136 archivos en /src | **~25 archivos** |
| **Diseño** | Material Design | **Modern/Glassmorphism** |

## 📝 Notas

- Este proyecto es compatible con el backend `nestjs-simple-backend`
- El diseño es totalmente responsive
- Listo para dark mode (solo falta implementar el toggle)
- Todos los errores del backend se manejan con toast notifications
- El middleware protege automáticamente las rutas del dashboard

## 📄 Licencia

MIT

---

Creado con ❤️ usando Next.js 15 y TailwindCSS
