# NestJS Simple Backend

![NestJS](https://img.shields.io/badge/NestJS-10-red?style=flat-square&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22-green?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue?style=flat-square&logo=postgresql)

Backend moderno y simplificado con NestJS, Prisma ORM y TypeScript. Proyecto base para aplicaciones REST API con autenticación JWT y sistema de roles.

## 🚀 Características

- ✅ **NestJS 10** - Framework progresivo de Node.js
- ✅ **Prisma ORM** - ORM de próxima generación para TypeScript
- ✅ **PostgreSQL** - Base de datos relacional
- ✅ **Autenticación JWT** - Sistema de autenticación seguro
- ✅ **Roles (ADMIN/USER)** - Sistema simple de autorización basado en roles
- ✅ **Swagger/OpenAPI** - Documentación automática de API
- ✅ **Validación** - Validación automática con class-validator
- ✅ **TypeScript** - Tipado estático para mejor desarrollo

## 📁 Estructura del Proyecto

```
src/
├── auth/                      # Módulo de autenticación
│   ├── decorators/            # Decorador de roles
│   ├── dto/                   # DTOs de autenticación
│   ├── guards/                # Guards (JWT y Roles)
│   └── strategies/            # Estrategias de Passport
├── common/                    # Utilidades comunes
│   ├── decorators/            # Decoradores personalizados
│   ├── filters/               # Filtros de excepciones
│   └── interceptors/          # Interceptores
├── prisma/                    # Módulo de Prisma
├── products/                  # Módulo de productos (ejemplo)
├── users/                     # Módulo de usuarios
├── app.module.ts              # Módulo principal
└── main.ts                    # Punto de entrada
```

## 🛠️ Instalación

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd nestjs-simple-backend
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env
```

Edita `.env` con tu configuración:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/nestjs_simple?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRATION="7d"
PORT=3000
NODE_ENV=development
```

4. **Configurar la base de datos**

```bash
# Generar cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar base de datos (opcional)
npm run prisma:seed
```

## 🎯 Uso

### Desarrollo

```bash
npm run start:dev
```

La aplicación estará disponible en:
- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api

### Producción

```bash
# Compilar
npm run build

# Ejecutar
npm run start:prod
```

## 📚 API Endpoints

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Registrar nuevo usuario | No |
| POST | `/auth/login` | Iniciar sesión | No |
| GET | `/auth/profile` | Obtener perfil del usuario | Sí |

### Usuarios

| Método | Endpoint | Descripción | Role |
|--------|----------|-------------|------|
| POST | `/users` | Crear usuario | ADMIN |
| GET | `/users` | Listar todos los usuarios | USER/ADMIN |
| GET | `/users/:id` | Obtener usuario por ID | USER/ADMIN |
| PATCH | `/users/:id` | Actualizar usuario | ADMIN |
| DELETE | `/users/:id` | Eliminar usuario | ADMIN |

### Productos

| Método | Endpoint | Descripción | Role |
|--------|----------|-------------|------|
| POST | `/products` | Crear producto | ADMIN |
| GET | `/products` | Listar productos | Público |
| GET | `/products/:id` | Obtener producto por ID | Público |
| PATCH | `/products/:id` | Actualizar producto | ADMIN |
| DELETE | `/products/:id` | Eliminar producto | ADMIN |

## 🔑 Usuarios de Prueba

Después de ejecutar el seed, tendrás estos usuarios:

**Admin:**
- Email: `admin@example.com`
- Password: `admin123`
- Role: `ADMIN`

**Usuario Regular:**
- Email: `user@example.com`
- Password: `user123`
- Role: `USER`

## 🗄️ Comandos de Prisma

```bash
# Generar cliente de Prisma
npm run prisma:generate

# Crear y aplicar migración
npm run prisma:migrate

# Abrir Prisma Studio (GUI para la DB)
npm run prisma:studio

# Ejecutar seed
npm run prisma:seed
```

## 🧪 Testing

```bash
# Tests unitarios
npm run test

# Tests con cobertura
npm run test:cov

# Tests e2e
npm run test:e2e
```

## 🔧 Scripts Disponibles

```bash
npm run build          # Compilar proyecto
npm run start          # Iniciar aplicación
npm run start:dev      # Modo desarrollo con watch
npm run start:prod     # Modo producción
npm run lint           # Ejecutar ESLint
npm run lint:fix       # Corregir errores de ESLint
npm run format         # Formatear código con Prettier
```

## 📦 Tecnologías Principales

- [NestJS](https://nestjs.com) - Framework backend
- [Prisma](https://www.prisma.io) - ORM
- [PostgreSQL](https://www.postgresql.org) - Base de datos
- [Passport](http://www.passportjs.org) - Autenticación
- [JWT](https://jwt.io) - Tokens de acceso
- [Swagger](https://swagger.io) - Documentación API
- [class-validator](https://github.com/typestack/class-validator) - Validación
- [bcrypt](https://www.npmjs.com/package/bcrypt) - Hash de contraseñas

## 🚀 Próximos Pasos

Después de configurar el proyecto, puedes:

1. **Explorar la API** - Visita http://localhost:3000/api para ver la documentación Swagger
2. **Probar endpoints** - Usa Postman, Insomnia o el Swagger UI
3. **Crear nuevos módulos** - Sigue la estructura de `products` o `users`
4. **Personalizar** - Adapta el proyecto a tus necesidades

## 📄 Licencia

MIT

---

Creado con ❤️ usando NestJS y Prisma
