# 📋 REM — Requirement Management System

<div align="center">

![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Material](https://img.shields.io/badge/Angular%20Material-21-757575?style=for-the-badge&logo=material-design&logoColor=white)
![License](https://img.shields.io/badge/License-Private-red?style=for-the-badge)

**Sistema de Gestión de Requisitos basado en el estándar IEEE 830**

Aplicación SPA construida con Angular 21 y Standalone Components para la gestión integral de requisitos de software, incluyendo creación de proyectos, trazabilidad, historial de cambios y exportación de documentos ERS.

</div>

---

## 🚀 Inicio Rápido

### Prerrequisitos

| Herramienta | Versión mínima |
|---|---|
| **Node.js** | 18 LTS o superior |
| **npm** | 9+ |
| **Angular CLI** | 21+ (incluido en devDependencies) |

### Instalación

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd rem-frontend

# 2. Instalar dependencias
npm install
```

### Ejecutar en desarrollo

```bash
npm start
```

La aplicación estará disponible en **[http://localhost:4200](http://localhost:4200)**

> [!NOTE]
> El servidor de desarrollo incluye hot-reload automático. Los cambios en código se reflejan al instante sin reiniciar.

### Compilar para producción

```bash
npm run build
```

Los archivos compilados se generan en `dist/rem-frontend/`.

### Ejecutar en modo SSR (Server-Side Rendering)

```bash
# Primero compilar
npm run build

# Luego ejecutar el servidor
npm run serve:ssr:rem-frontend
```

---

## 🧪 Testing

```bash
# Ejecutar pruebas unitarias
npm test

# Ejecutar en modo watch (desarrollo continuo)
npm run watch
```

---

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── core/                    # Servicios singleton, guards, interceptors
│   │   ├── guards/              # AuthGuard, RoleGuard
│   │   ├── interceptors/        # JWT Auth, Error handler
│   │   ├── models/              # Interfaces TypeScript
│   │   └── services/            # AuthService, ProjectService, RequirementService
│   ├── shared/                  # Componentes standalone reutilizables
│   │   └── components/          # Navbar, Sidebar
│   ├── features/                # Funcionalidades principales
│   │   ├── auth/                # Login
│   │   ├── dashboard/           # Panel de control
│   │   ├── projects/            # Gestión de proyectos
│   │   ├── requirements/        # Gestión de requisitos (próximamente)
│   │   └── export/              # Exportación ERS (próximamente)
│   ├── app.ts                   # Componente raíz con layout
│   ├── app.routes.ts            # Rutas principales (lazy loading)
│   └── app.config.ts            # Providers globales
├── environments/                # Configuración por entorno
│   ├── environment.ts           # Desarrollo (localhost:8080)
│   └── environment.prod.ts      # Producción
└── styles.css                   # Estilos globales
```

---

## ⚙️ Configuración del Backend

La aplicación se conecta a un backend **Spring Boot** vía REST API.

| Entorno | URL Base API | Archivo |
|---|---|---|
| Desarrollo | `http://localhost:8080/api` | `src/environments/environment.ts` |
| Producción | Configurar en deploy | `src/environments/environment.prod.ts` |

> [!IMPORTANT]
> Asegúrate de que el backend esté corriendo en `http://localhost:8080` antes de intentar iniciar sesión o consumir datos.

---

## 🎨 Stack Tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| **Angular** | 21.2 | Framework SPA (Standalone Components) |
| **TypeScript** | 5.9 | Lenguaje tipado |
| **Angular Material** | 21.2 | Componentes UI (Material Design 3) |
| **RxJS** | 7.8 | Programación reactiva |
| **Express** | 5.1 | SSR Server |
| **Vitest** | 4.0 | Testing unitario |

---

## 🔐 Autenticación

El sistema utiliza **JWT (JSON Web Tokens)** para autenticación:

- Token almacenado en `localStorage`
- Interceptor HTTP que adjunta `Bearer token` automáticamente
- Refresh automático del token antes de expirar
- Guards de ruta que protegen páginas autenticadas
- Guard de roles (`ANALISTA`, `JEFE_PROYECTO`, `TECNICO`)

---

## 🗂️ Funcionalidades

| Módulo | Estado | Descripción |
|---|---|---|
| 🔑 **Login** | ✅ Completo | Formulario con validación, recordarme, toggle password |
| 📊 **Dashboard** | ✅ Base | Estadísticas, accesos rápidos |
| 📁 **Proyectos** | ✅ Completo | CRUD de proyectos, editor de especificación ERS |
| 📝 **Requisitos** | ✅ Completo | CRUD, cambio de estado, asignación, nivel de ceremonia (Alta/Baja), especificación JSON dinámica |
| 🔗 **Trazabilidad** | ✅ Completo | Matriz de dependencias y relación con stakeholders |
| 📜 **Historial** | ✅ Completo | Cambios cronológicos inmutables de auditoría |
| 📄 **Exportar ERS** | ✅ Completo | Editor de texto enriquecido (Quill) y generación DOCX en navegador (html-docx-js) |
| 🔄 **CCB (Cambios)** | ✅ Completo | Motor de evaluación de riesgos impulsado por **Red Bayesiana Naive** |
| 👤 **Perfil** | 🔲 Pendiente | Editar datos, cambiar contraseña |

---

## 📝 Personalización

### Logos y Recursos

Los logos del sistema son genéricos por defecto. Para personalizar, busca los comentarios `TODO` en el código:

```bash
# Encontrar todos los puntos de personalización
grep -r "TODO: Reemplazar" src/
```

Archivos principales a modificar:
- `src/app/shared/components/navbar/navbar.component.html` — Logo en la barra superior
- `src/app/shared/components/sidebar/sidebar.component.html` — Marca en el sidebar
- `src/app/features/auth/login/login.component.html` — Logo en la pantalla de login
- `src/index.html` — Favicon
- `src/assets/images/` — Agregar aquí `logo.svg`, `logo-dark.svg`, etc.

### Tema de colores

El tema se configura en `src/material-theme.scss` usando las paletas de Angular Material.

---

## 📚 Documentación Adicional

La carpeta `contexto/` contiene la documentación completa del sistema:

| Documento | Contenido |
|---|---|
| `01_ERS_Requirement_Management.md` | Especificación de Requisitos (IEEE 830) |
| `02_DESARROLLO_Backend_SpringBoot.md` | Arquitectura y endpoints del backend |
| `03_DESARROLLO_Frontend_Angular.md` | Requisitos y arquitectura del frontend |
| `04_MODELO_DATOS.md` | Modelo de datos SQL |
| `05_GUIA_PRUEBAS_API.md` | Guía de pruebas con Postman |

---

<div align="center">

Hecho con ❤️ usando **Angular 21** + **Material Design 3**

</div>
