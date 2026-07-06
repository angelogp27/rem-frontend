# 📄 Especificación de Requisitos de Software: Sistema REM

Este documento detalla los **Requisitos Reales del Sistema de Gestión de Requisitos (REM)** que hemos estado construyendo. Describe las funciones clave de la aplicación, su nivel de ceremonia y el flujo básico de uso, ideal para el informe final del proyecto.

---

## 1. Módulo de Captura y Gestión

| Código | Descripción | Nivel de Ceremonia | Flujo Básico |
|--------|-------------|--------------------|--------------|
| **RF-REM-01** | **Gestión de Proyectos:** El sistema debe permitir crear, listar y editar proyectos de software, asignando Jefe de Proyecto y Analista. | 🟢 **Baja Ceremonia** | 1. Usuario navega a Proyectos.<br>2. Ingresa datos básicos (Nombre, Código).<br>3. Sistema guarda y muestra en grilla. |
| **RF-REM-02** | **Registro de Stakeholders:** El sistema debe permitir registrar interesados por proyecto, definiendo su rol y nivel de influencia. | 🟢 **Baja Ceremonia** | 1. Entra al proyecto.<br>2. Abre pestaña Captura.<br>3. Registra nuevo stakeholder con datos de contacto. |
| **RF-REM-03** | **Captura de Requisitos de Alta Ceremonia:** El sistema debe permitir especificar Casos de Uso complejos con hasta 13 secciones detalladas (garantías, flujos, reglas, RNF incrustados). | 🔴 **Alta Ceremonia** | 1. Analista hace clic en 'Nuevo Requisito'.<br>2. Selecciona 'Alta Ceremonia'.<br>3. Completa matriz completa de campos.<br>4. Sistema guarda en BD como JSON estructurado. |
| **RF-REM-04** | **Captura de Requisitos de Baja Ceremonia:** El sistema debe permitir registrar requisitos ágiles (Historias de Usuario / Casos compactos) con 9 campos esenciales. | 🟢 **Baja Ceremonia** | 1. Selecciona 'Baja Ceremonia'.<br>2. Llena título, flujo básico y actor.<br>3. Sistema persiste versión simplificada. |

## 2. Módulo de Trazabilidad y Especificación

| Código | Descripción | Nivel de Ceremonia | Flujo Básico |
|--------|-------------|--------------------|--------------|
| **RF-REM-05** | **Generación Dinámica ERS (Backend):** El sistema debe exportar un documento Word (.docx) basado en IEEE 830, adaptando la estructura si el requisito es de Alta o Baja Ceremonia. | 🔴 **Alta Ceremonia** | 1. Usuario clic en 'Exportar ERS'.<br>2. Backend lee BD y ensambla texto.<br>3. Inyecta placeholders y mapea atributos ISO 25010.<br>4. Retorna archivo descargable. |
| **RF-REM-06** | **Matriz de Trazabilidad (Tabla):** El sistema debe mostrar dependencias cruzadas entre requisitos y stakeholders asociados en un formato tabular. | 🟢 **Baja Ceremonia** | 1. Usuario ingresa a pestaña Especificación.<br>2. Selecciona vista Tabla.<br>3. Interfaz carga grilla de dependencias. |
| **RF-REM-07** | **Trazabilidad Gráfica (Redes/Nodos):** El sistema debe visualizar las dependencias de los requisitos como un Grafo Interactivo (Nodos y Aristas). | 🔴 **Alta Ceremonia** | 1. En Especificación, cambia switch a 'Grafo'.<br>2. Vis-Network renderiza nodos con físicas.<br>3. Usuario arrastra nodos para explorar impacto. |

## 3. Módulo de Validación y Gestión de Cambios

| Código | Descripción | Nivel de Ceremonia | Flujo Básico |
|--------|-------------|--------------------|--------------|
| **RF-REM-08** | **Checklist de Peer Review:** El sistema debe permitir validar si un requisito es Atómico, Testable, Factible, No ambiguo y Completo. | 🟢 **Baja Ceremonia** | 1. QA/Analista abre requisito en Validación.<br>2. Marca checkboxes de calidad.<br>3. Agrega observaciones y guarda. |
| **RF-REM-09** | **Gestión de Solicitudes de Cambio (CR):** El sistema debe permitir solicitar modificaciones a requisitos ya aprobados, documentando impacto técnico y esfuerzo. | 🟢 **Baja Ceremonia** | 1. Usuario crea Change Request (CR).<br>2. Justifica el cambio.<br>3. Pasa a estado 'Propuesto'. |
| **RF-REM-10** | **Análisis de Riesgo con Redes Bayesianas:** El sistema debe calcular probabilísticamente el riesgo (%) de implementar una Solicitud de Cambio basándose en métricas del requisito (prioridad, dependencias, complejidad). | 🔴 **Alta Ceremonia** | 1. Se registra la Solicitud de Cambio.<br>2. El motor backend de Inferencia Bayesiana cruza variables (nodos del CR y Requisito).<br>3. El sistema asigna un % de riesgo automático y muestra el flujo al usuario. |

---

## ⚙️ Requisitos No Funcionales (RNF) del REM

| Código | Atributo ISO 25010 | Descripción |
|--------|--------------------|-------------|
| **RNF-REM-01** | **Rendimiento** | El servidor backend (Spring Boot) debe poder auto-generar y retornar el documento ERS (.docx) en menos de **3 segundos** para proyectos de tamaño medio (hasta 200 requisitos). |
| **RNF-REM-02** | **Usabilidad** | La interfaz de usuario debe estar construida bajo los estándares de Material Design (Angular Material) asegurando contrastes adecuados y feedback visual (snackbars) inmediato ante cada acción. |
| **RNF-REM-03** | **Fiabilidad / Robustez** | La lógica de almacenamiento de los Casos de Uso debe soportar polimorfismo estructural (JSONB en PostgreSQL) para prevenir errores de migración al alternar entre Alta y Baja ceremonia. |
| **RNF-REM-04** | **Compatibilidad** | El grafo interactivo de trazabilidad debe renderizarse sin tirones a 60FPS usando aceleración por hardware del navegador cliente. |
| **RNF-REM-05** | **Arquitectura** | El sistema debe mantener una separación estricta (API REST) para aislar completamente la lógica de inferencia Bayesiana del renderizado de componentes web. |
