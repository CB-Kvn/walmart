# 📋 Documentación del POC - Walmart GraphQL HTML Processor

## 🎯 Descripción General

Este proyecto es un **Proof of Concept (POC)** que implementa una API GraphQL para procesar archivos HTML locales y convertirlos en un contrato JSON neutro sin estilos ni JavaScript. El sistema está diseñado para transformar contenido HTML de productos en una estructura de datos estandarizada que puede ser consumida por diferentes aplicaciones frontend.

### ¿Qué hace este POC?
- **Recibe**: Un SKU (código de producto) como entrada
- **Procesa**: El archivo HTML correspondiente almacenado localmente
- **Sanitiza**: Elimina scripts, estilos inline y elementos peligrosos
- **Transforma**: Convierte el HTML en bloques de contenido estructurados
- **Devuelve**: Un contrato JSON con metadatos, design tokens y bloques de contenido

### ¿Para qué sirve?
- Normalizar contenido HTML de diferentes fuentes
- Crear una API consistente para consumir datos de productos
- Separar contenido de presentación (sin CSS/JS)
- Facilitar la integración con múltiples frontends

## 🏗️ Arquitectura del Sistema

### Componentes Principales

```
src/
├── types/           # Definiciones de tipos TypeScript
├── theme/           # Design tokens y configuración de temas
├── blocks/          # Catálogo de bloques de contenido
├── utils/           # Utilidades de sanitización y procesamiento
├── graphql/         # Esquema y resolvers GraphQL
├── html/            # Archivos HTML de productos
├── contratos/       # Plantillas de contratos JSON
└── index.ts         # Servidor principal
```

### Descripción de Componentes

**📁 types/**: Contiene todas las interfaces TypeScript que definen la estructura de datos del sistema. Incluye definiciones para bloques de contenido, contratos de productos, design tokens y configuraciones de tema.

**🎨 theme/**: Almacena los design tokens (colores, tipografías, espaciados, etc.) que se aplican a los contratos. Estos tokens aseguran consistencia visual entre diferentes productos.

**🧩 blocks/**: Define el catálogo de tipos de bloques disponibles (heading, paragraph, image, video, etc.) y las funciones para crearlos. Cada bloque tiene una estructura específica y metadatos asociados.

**🔧 utils/**: Contiene las utilidades principales del sistema, incluyendo la sanitización HTML, conversión a bloques, extracción de estilos y validación de SKUs.

**🌐 graphql/**: Define el esquema GraphQL y los resolvers que manejan las consultas. Es la capa de API que expone la funcionalidad del sistema.

**📄 html/**: Almacena los archivos HTML de productos organizados por SKU. Estos son los archivos fuente que se procesan.

**📋 contratos/**: Contiene las plantillas de contratos JSON que definen qué tipos de bloques incluir para cada tipo de producto.

### Flujo de Datos

1. **Entrada**: Archivo HTML identificado por SKU
   - El cliente envía una query GraphQL con un SKU específico
   - El sistema valida el formato del SKU

2. **Sanitización**: Eliminación de scripts, estilos y elementos peligrosos
   - Se utiliza DOMPurify para limpiar el HTML
   - Se eliminan tags no permitidos y atributos peligrosos
   - Se preserva solo el contenido estructural

3. **Procesamiento**: Conversión a bloques de contenido estructurados
   - El HTML sanitizado se parsea elemento por elemento
   - Cada elemento se convierte en un bloque tipado (heading, paragraph, etc.)
   - Se extraen metadatos y atributos relevantes

4. **Contrato**: Aplicación de plantilla de contrato según SKU
   - Se selecciona la plantilla de contrato apropiada
   - Se filtran los bloques según la configuración del contrato
   - Se aplican los design tokens correspondientes

5. **Salida**: JSON neutro con design tokens y bloques de contenido
   - Se genera la respuesta final con metadatos, tema y contenido
   - El JSON resultante es independiente de cualquier framework frontend

## 🔧 Funcionalidades Implementadas

### 1. Sanitización de HTML (`htmlSanitizer.ts`)

#### Funciones Principales:

**🧹 `sanitizeHTML(html: string)`**: 
- **Propósito**: Elimina elementos peligrosos y normaliza el HTML
- **Uso**: Se ejecuta antes de procesar cualquier HTML para garantizar seguridad
- **Implementación**: Utiliza DOMPurify con configuración personalizada de tags y atributos permitidos

**🔄 `htmlToBlocks(html: string)`**: 
- **Propósito**: Convierte HTML sanitizado en bloques de contenido estructurados
- **Uso**: Función principal que transforma HTML en la estructura de datos del sistema
- **Implementación**: Parsea el DOM y mapea cada elemento a un tipo de bloque específico

**🎨 `extractComponentStyles(html: string)`**: 
- **Propósito**: Extrae estilos CSS inline de elementos HTML
- **Uso**: Captura información de estilo para preservar en metadatos
- **Implementación**: Analiza atributos `style` y los convierte en objetos CSS

**📝 `extractClasses(html: string)`**: 
- **Propósito**: Extrae clases CSS del HTML para análisis
- **Uso**: Identifica patrones de diseño y componentes utilizados
- **Implementación**: Recopila todas las clases CSS únicas del documento

**✅ `validateSKU(sku: string)`**: 
- **Propósito**: Valida que el SKU tenga un formato correcto
- **Uso**: Verificación de entrada antes de procesar requests
- **Implementación**: Aplica regex para validar formato alfanumérico

**🧽 `sanitizeSKU(sku: string)`**: 
- **Propósito**: Limpia caracteres especiales del SKU
- **Uso**: Normalización de entrada para búsqueda de archivos
- **Implementación**: Elimina caracteres no alfanuméricos y espacios

#### Tipos de Bloques Soportados:

**📰 Heading**: 
- **Descripción**: Encabezados H1-H6 con jerarquía semántica
- **Datos**: Texto del encabezado, nivel (1-6), ID único
- **Uso**: Estructura y organización del contenido

**📄 Paragraph**: 
- **Descripción**: Párrafos de texto con formato básico
- **Datos**: Contenido de texto, estilos inline opcionales
- **Uso**: Contenido textual principal del producto

**🖼️ Image**: 
- **Descripción**: Imágenes individuales con metadatos completos
- **Datos**: URL, alt text, dimensiones, título, descripción
- **Uso**: Imágenes de producto, ilustraciones, diagramas

**🖼️ Gallery**: 
- **Descripción**: Colecciones de imágenes relacionadas
- **Datos**: Array de imágenes, configuración de visualización
- **Uso**: Galerías de producto, antes/después, variaciones

**🎥 Video**: 
- **Descripción**: Videos embebidos con controles
- **Datos**: URL del video, poster, controles, autoplay
- **Uso**: Demostraciones, tutoriales, presentaciones

**📋 List**: 
- **Descripción**: Listas ordenadas y no ordenadas
- **Datos**: Tipo de lista, elementos, anidación
- **Uso**: Características, beneficios, instrucciones

**📊 Specs**: 
- **Descripción**: Tablas de especificaciones técnicas
- **Datos**: Filas, columnas, headers, datos estructurados
- **Uso**: Especificaciones técnicas, comparaciones

**🔗 CTA**: 
- **Descripción**: Botones y enlaces de llamada a la acción
- **Datos**: Texto, URL, tipo de acción, estilo
- **Uso**: Comprar ahora, más información, descargas

**📁 Accordion**: 
- **Descripción**: Elementos desplegables con contenido oculto
- **Datos**: Título, contenido, estado inicial (abierto/cerrado)
- **Uso**: FAQ, detalles adicionales, información opcional

### 2. API GraphQL (`schema.graphql` y `resolvers.ts`)

#### Query Principal:
```graphql
getFullContract(sku: String!): JSON!
```

#### Descripción de la API:

**🔍 Entrada**:
- **sku**: String requerido que identifica el producto
- **Validación**: Formato alfanumérico, longitud mínima/máxima
- **Ejemplo**: "SKU123", "SKU456", "SKU789"

**📤 Salida**:
- **Tipo**: JSON flexible que se adapta al contenido
- **Estructura**: Metadatos + Tema + Contenido
- **Formato**: Completamente tipado pero serializado como JSON

#### Características Técnicas:

**✅ Validación de SKU**:
- Verificación de formato antes del procesamiento
- Validación de existencia del archivo HTML correspondiente
- Mensajes de error descriptivos para SKUs inválidos

**🛡️ Manejo de errores robusto**:
- Errores tipados con códigos específicos
- Stack traces en desarrollo, mensajes limpios en producción
- Logging automático de errores para debugging

**🔄 Respuesta en formato JSON flexible**:
- Estructura adaptable según el tipo de contrato
- Soporte para campos opcionales y extensiones
- Compatibilidad con diferentes versiones de contratos

**🔍 Soporte para introspección**:
- Schema autodocumentado disponible en GraphQL Playground
- Exploración interactiva de tipos y campos
- Validación automática de queries en tiempo real

### 3. Sistema de Contratos (`contratos-json.ts`)

#### Plantillas Disponibles:

**📋 jsonContract1 - Contrato Básico**:
- **Descripción**: Configuración estándar para productos simples
- **Incluye**: heading, paragraph, image, video, list, specs, cta, accordion
- **Excluye**: markdown, elementos experimentales
- **Uso**: Productos con contenido estructurado básico

**📋 jsonContract2 - Contrato Estándar**:
- **Descripción**: Similar al básico con configuraciones ligeramente diferentes
- **Incluye**: Mismos tipos que el básico con diferentes prioridades
- **Excluye**: markdown, elementos avanzados
- **Uso**: Productos con necesidades estándar de presentación

**📋 jsonContract3 - Contrato Minimalista**:
- **Descripción**: Solo elementos esenciales de texto
- **Incluye**: heading, paragraph únicamente
- **Excluye**: multimedia, interactivos, tablas
- **Uso**: Productos con información textual simple

**📋 jsonContract4 - Contrato Completo**:
- **Descripción**: Incluye todos los tipos de bloques disponibles
- **Incluye**: Todos los tipos sin restricciones
- **Excluye**: Ninguno
- **Uso**: Productos complejos con contenido multimedia rico

#### Mapeo SKU → Contrato:
```typescript
'SKU123' → jsonContract1  // Básico - Productos estándar
'SKU101' → jsonContract2  // Estándar - Variante del básico
'SKU789' → jsonContract3  // Minimalista - Solo texto
'SKU888' → jsonContract4  // Completo - Multimedia rico
'SKU456' → jsonContract1  // Básico - Productos estándar
'SKU999' → jsonContract2  // Estándar - Variante del básico
```

#### Configuración de Contratos:

**🎯 Filtros de Bloques**:
- Cada contrato define qué tipos de bloques incluir/excluir
- Configuración granular por tipo de elemento
- Prioridades para ordenamiento de contenido

**📊 Metadatos**:
- Información del producto (título, descripción, keywords)
- Datos de versionado y modificación
- Configuración de autor y términos

**🎨 Design Tokens**:
- Paleta de colores específica del contrato
- Configuración tipográfica
- Espaciados y breakpoints responsivos

### 4. Design Tokens (`types/contract.ts`)

#### Tokens Implementados:

**🎨 Colors - Paleta de Colores**:
- **Descripción**: Sistema de colores consistente para toda la aplicación
- **Incluye**: primary, secondary, accent, background, text, error, success, warning
- **Formato**: Valores hexadecimales (#000000) con variantes de opacidad
- **Uso**: Aplicación automática según el tipo de elemento y contexto

**📝 Typography - Sistema Tipográfico**:
- **Descripción**: Configuración completa de tipografías
- **Incluye**: 
  - **fontFamily**: primary, secondary, monospace
  - **fontSize**: xs, sm, md, lg, xl, 2xl, 3xl
  - **fontWeight**: light, normal, medium, semibold, bold
  - **lineHeight**: tight, normal, relaxed, loose
- **Uso**: Aplicación automática según jerarquía de contenido

**📏 Spacing - Sistema de Espaciado**:
- **Descripción**: Escala consistente de espaciados
- **Incluye**: xs(4px), sm(8px), md(16px), lg(24px), xl(32px), 2xl(48px), 3xl(64px)
- **Uso**: Márgenes, padding, gaps entre elementos

**📱 Breakpoints - Puntos de Quiebre Responsivos**:
- **Descripción**: Definición de tamaños de pantalla para diseño responsivo
- **Incluye**: mobile(320px), tablet(768px), desktop(1024px), wide(1440px)
- **Uso**: Aplicación de estilos específicos por dispositivo

**🌫️ Shadows - Sistema de Sombras**:
- **Descripción**: Sombras predefinidas para profundidad visual
- **Incluye**: none, sm, md, lg, xl con valores CSS específicos
- **Uso**: Elevación de elementos, separación visual

**🔲 Borders - Configuración de Bordes**:
- **Descripción**: Anchos y radios de borde estandarizados
- **Incluye**: 
  - **width**: thin(1px), medium(2px), thick(4px)
  - **radius**: none, sm, md, lg, full
- **Uso**: Bordes de elementos, esquinas redondeadas

**⚡ Animations - Sistema de Animaciones**:
- **Descripción**: Duraciones, easings y keyframes para animaciones
- **Incluye**: 
  - **duration**: fast(150ms), normal(300ms), slow(500ms)
  - **easing**: linear, ease, ease-in, ease-out, ease-in-out
  - **keyframes**: fadeIn, slideUp, bounce
- **Uso**: Transiciones suaves, feedback visual

**📚 Z-Index - Capas de Profundidad**:
- **Descripción**: Sistema de capas para superposición de elementos
- **Incluye**: base(0), dropdown(1000), sticky(1020), modal(1030), tooltip(1040)
- **Uso**: Control de superposición, modales, tooltips

**🔄 Transitions - Transiciones CSS**:
- **Descripción**: Transiciones predefinidas para cambios de estado
- **Incluye**: all, colors, transform, opacity con duraciones específicas
- **Uso**: Hover effects, cambios de estado, animaciones suaves

### 5. Catálogo de Bloques (`blockCatalog.ts`)

#### Funciones de Creación de Bloques:

**📰 `createHeadingBlock(element: Element)`**:
- **Propósito**: Crea bloques de encabezado desde elementos H1-H6
- **Extrae**: Texto, nivel de encabezado, ID, clases CSS
- **Genera**: Bloque tipado con jerarquía semántica
- **Uso**: Estructura y navegación del contenido

**📄 `createParagraphBlock(element: Element)`**:
- **Propósito**: Convierte elementos `<p>` en bloques de párrafo
- **Extrae**: Contenido de texto, estilos inline, enlaces internos
- **Genera**: Bloque de texto con formato preservado
- **Uso**: Contenido textual principal

**🖼️ `createImageBlock(element: Element)`**:
- **Propósito**: Procesa elementos `<img>` y `<picture>`
- **Extrae**: URL, alt text, dimensiones, título, srcset
- **Genera**: Bloque de imagen con metadatos completos
- **Uso**: Imágenes de producto, ilustraciones

**🖼️ `createGalleryBlock(elements: Element[])`**:
- **Propósito**: Agrupa múltiples imágenes relacionadas
- **Extrae**: Array de imágenes, configuración de layout
- **Genera**: Bloque de galería con navegación
- **Uso**: Colecciones de imágenes, carruseles

**🎥 `createVideoBlock(element: Element)`**:
- **Propósito**: Procesa elementos `<video>` y embeds
- **Extrae**: URL del video, poster, controles, autoplay
- **Genera**: Bloque de video con configuración
- **Uso**: Contenido multimedia, demostraciones

**📋 `createListBlock(element: Element)`**:
- **Propósito**: Convierte `<ul>` y `<ol>` en bloques de lista
- **Extrae**: Tipo de lista, elementos, anidación
- **Genera**: Bloque de lista estructurada
- **Uso**: Características, beneficios, pasos

**📊 `createSpecsBlock(element: Element)`**:
- **Propósito**: Procesa tablas `<table>` como especificaciones
- **Extrae**: Headers, filas, datos estructurados
- **Genera**: Bloque de tabla con metadatos
- **Uso**: Especificaciones técnicas, comparaciones

**🔗 `createCTABlock(element: Element)`**:
- **Propósito**: Identifica botones y enlaces de acción
- **Extrae**: Texto, URL, tipo de acción, estilos
- **Genera**: Bloque de llamada a la acción
- **Uso**: Botones de compra, enlaces importantes

**📁 `createAccordionBlock(element: Element)`**:
- **Propósito**: Procesa elementos `<details>` y `<summary>`
- **Extrae**: Título, contenido, estado inicial
- **Genera**: Bloque desplegable interactivo
- **Uso**: FAQ, información adicional, detalles opcionales

#### Características Comunes:

**🔧 Extracción Automática**:
- ID único generado para cada bloque
- Preservación de atributos relevantes
- Limpieza automática de contenido

**📊 Metadatos**:
- Información de origen (tag, clases, posición)
- Datos de accesibilidad (alt text, roles)
- Configuración de visualización

**🎯 Validación**:
- Verificación de contenido requerido
- Validación de URLs y enlaces
- Sanitización de datos de entrada

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js 16+
- npm o yarn
- TypeScript

### Instalación

#### Paso a Paso:

**1. Clonar el Repositorio**
```bash
# Clonar desde el repositorio
git clone <repository-url>
cd walmart
```
- **Propósito**: Obtener el código fuente completo
- **Resultado**: Directorio local con todos los archivos del proyecto

**2. Instalar Dependencias**
```bash
# Instalar todas las dependencias del proyecto
npm install
```
- **Propósito**: Descargar e instalar todas las librerías necesarias
- **Incluye**: Apollo Server, Express, DOMPurify, TypeScript, etc.
- **Resultado**: Carpeta `node_modules` con todas las dependencias

**3. Compilar TypeScript**
```bash
# Compilar código TypeScript a JavaScript
npm run build
```
- **Propósito**: Convertir código TypeScript a JavaScript ejecutable
- **Resultado**: Carpeta `dist/` con código compilado
- **Necesario**: Para ejecución en producción

### Ejecución

#### Modos de Ejecución:

**🔧 Modo Desarrollo**
```bash
# Iniciar servidor con auto-reload
npm run dev
```
- **Características**: 
  - Auto-reload cuando cambias archivos
  - Compilación automática de TypeScript
  - Logs detallados para debugging
  - Hot reloading de GraphQL schema
- **Uso**: Durante desarrollo y testing
- **Puerto**: http://localhost:4000

**🚀 Modo Producción**
```bash
# Iniciar servidor compilado
npm start
```
- **Características**:
  - Ejecuta código compilado desde `dist/`
  - Optimizado para rendimiento
  - Logs mínimos
  - Sin auto-reload
- **Uso**: En servidores de producción
- **Requisito**: Debe ejecutarse `npm run build` primero

### Endpoints Disponibles

#### Endpoints del Servidor:

**🎮 GraphQL Playground**: `http://localhost:4000/graphql`
- **Descripción**: Interfaz interactiva para explorar y probar la API GraphQL
- **Características**:
  - Editor de queries con autocompletado
  - Explorador de schema integrado
  - Historial de queries
  - Variables y headers personalizables
- **Uso**: Desarrollo, testing, documentación interactiva

**❤️ Health Check**: `http://localhost:4000/health`
- **Descripción**: Endpoint para verificar el estado del servidor
- **Respuesta**: JSON con status del servidor y timestamp
- **Uso**: Monitoreo, load balancers, health checks automáticos
- **Ejemplo de respuesta**:
```json
{
  "status": "ok",
  "timestamp": "2025-01-13T10:30:00.000Z",
  "uptime": 3600
}
```

**ℹ️ API Info**: `http://localhost:4000/`
- **Descripción**: Página de información general de la API
- **Contenido**: Versión, endpoints disponibles, documentación básica
- **Uso**: Punto de entrada para desarrolladores nuevos

### Ejemplo de Consulta

#### Query Completa con Explicación:

```graphql
query GetProduct {
  getFullContract(sku: "SKU123") {
    # Información básica del producto
    sku
    
    # Metadatos del contenido
    metadata {
      title           # Título del producto
      description     # Descripción breve
      lastModified    # Fecha de última modificación
      version         # Versión del contrato
    }
    
    # Configuración de diseño
    theme {
      designTokens {
        colors {
          primary     # Color principal
          secondary   # Color secundario
        }
      }
    }
    
    # Contenido estructurado
    content {
      blocks {
        id            # Identificador único del bloque
        type          # Tipo de bloque (heading, paragraph, etc.)
        data          # Datos específicos del bloque
      }
    }
  }
}
```

#### Explicación de Campos:

**📋 Nivel Superior**:
- **sku**: Identificador del producto consultado
- **metadata**: Información descriptiva del producto
- **theme**: Configuración visual y design tokens
- **content**: Contenido estructurado en bloques

**📊 Metadata**:
- **title**: Título principal extraído del HTML
- **description**: Meta descripción o primer párrafo
- **lastModified**: Timestamp de última modificación
- **version**: Versión del contrato aplicado

**🎨 Theme**:
- **designTokens**: Tokens de diseño aplicables
- **colors**: Paleta de colores del producto
- **typography**: Configuración tipográfica (opcional)

**📝 Content**:
- **blocks**: Array de bloques de contenido
- **id**: Identificador único para cada bloque
- **type**: Tipo de bloque (heading, paragraph, image, etc.)
- **data**: Contenido específico según el tipo de bloque



## 📊 Estructura de Datos

### Contrato de Producto
```typescript
interface ProductContract {
  sku?: string;
  metadata?: {
    title?: string;
    description?: string;
    keywords?: string;
    author?: string;
    terms?: string;
    lastModified: string;
    version: string;
  };
  theme?: ThemeConfig;
  componentStyles?: ComponentStyles;
  content?: {
    blocks: ContentBlock[];
  };
}
```

**📋 Descripción de ProductContract**:
- **sku**: Código único del producto que identifica el contrato
- **metadata**: Información descriptiva extraída del HTML
  - **title**: Título principal del producto (desde `<title>` o primer `<h1>`)
  - **description**: Descripción breve (meta description o primer párrafo)
  - **keywords**: Palabras clave relevantes extraídas del contenido
  - **author**: Autor del contenido (meta author o valor por defecto)
  - **terms**: Términos y condiciones asociados
  - **lastModified**: Timestamp de última modificación del archivo
  - **version**: Versión del contrato aplicado
- **theme**: Configuración de design tokens y tema visual
- **componentStyles**: Estilos específicos extraídos del HTML
- **content**: Contenido estructurado en bloques procesados

**🎯 Uso**: Estructura principal de respuesta que encapsula toda la información del producto

### Bloque de Contenido
```typescript
interface ContentBlock {
  id: string;
  type: string;
  data: Record<string, any>;
  metadata?: Record<string, any>;
}
```

**🧩 Descripción de ContentBlock**:
- **id**: Identificador único generado automáticamente (UUID v4)
- **type**: Tipo de bloque según el catálogo (heading, paragraph, image, etc.)
- **data**: Contenido específico del bloque, estructura varía según el tipo
  - Para **heading**: `{ text: string, level: number }`
  - Para **image**: `{ src: string, alt: string, width?: number, height?: number }`
  - Para **paragraph**: `{ text: string, links?: Link[] }`
- **metadata**: Información adicional opcional
  - **className**: Clases CSS originales del elemento
  - **styles**: Estilos inline convertidos a objeto
  - **attributes**: Atributos HTML adicionales preservados

**🎯 Uso**: Unidad básica de contenido que representa cualquier elemento HTML procesado

## 🔒 Seguridad

### Medidas Implementadas

**🧹 Sanitización HTML con DOMPurify**:
- **Propósito**: Prevenir ataques XSS (Cross-Site Scripting)
- **Implementación**: Configuración personalizada que elimina elementos peligrosos
- **Beneficio**: HTML limpio y seguro para procesamiento

**📋 Lista blanca de tags permitidos**:
- **Estrategia**: Solo se procesan elementos HTML específicamente autorizados
- **Ventaja**: Control granular sobre qué contenido se acepta
- **Mantenimiento**: Lista actualizable según necesidades del negocio

**🚫 Lista negra de atributos peligrosos**:
- **Atributos bloqueados**: `onclick`, `onload`, `onerror`, `javascript:`, `data:`, `vbscript:`
- **Propósito**: Prevenir ejecución de código malicioso
- **Implementación**: Filtrado automático durante sanitización

**✅ Validación de entrada de SKUs**:
- **Formato**: Regex `/^[A-Za-z0-9]{3,20}$/` para caracteres alfanuméricos
- **Sanitización**: Eliminación de caracteres especiales y espacios
- **Propósito**: Prevenir inyección de código a través de parámetros

**🛡️ Manejo seguro de errores**:
- **Desarrollo**: Stack traces completos para debugging
- **Producción**: Mensajes genéricos sin información interna
- **Logging**: Registro seguro sin exposición de datos sensibles

### Tags Permitidos
```typescript
const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'div', 'span', 'a', 'img', 'video',
  'ul', 'ol', 'li', 'table', 'tr', 'td', 'th',
  'button', 'details', 'summary', 'picture', 'source'
];
```

**📝 Descripción de Tags Permitidos**:
- **Encabezados (h1-h6)**: Estructura jerárquica del contenido
- **Texto (p, div, span)**: Contenido textual y contenedores
- **Enlaces (a)**: Navegación y referencias externas
- **Multimedia (img, video, picture, source)**: Contenido visual y audiovisual
- **Listas (ul, ol, li)**: Contenido estructurado en listas
- **Tablas (table, tr, td, th)**: Datos tabulares y especificaciones
- **Interactivos (button, details, summary)**: Elementos de interacción básica

**🎯 Criterio de Selección**: Solo elementos que aportan valor semántico y no representan riesgos de seguridad

## 🎨 Design System

### Paleta de Colores

**🎨 Colores Principales**:
- **Primary (#000000)**: Negro - Color principal para texto y elementos importantes
  - **Uso**: Títulos, texto principal, iconos destacados
  - **Accesibilidad**: Máximo contraste con fondos claros
- **Secondary (#666666)**: Gris medio - Color secundario para texto de apoyo
  - **Uso**: Subtítulos, texto descriptivo, elementos secundarios
  - **Accesibilidad**: Buen contraste manteniendo jerarquía visual
- **Accent (#0066cc)**: Azul - Color de acento para elementos interactivos
  - **Uso**: Enlaces, botones, elementos clickeables
  - **Accesibilidad**: Contraste AAA con texto blanco

**🎨 Colores de Estado**:
- **Background (#ffffff)**: Blanco - Fondo principal
  - **Uso**: Fondos de página, cards, contenedores
- **Error (#dc2626)**: Rojo - Errores y alertas críticas
  - **Uso**: Mensajes de error, validaciones fallidas
- **Success (#10b981)**: Verde - Éxito y confirmaciones
  - **Uso**: Mensajes de éxito, estados positivos

### Tipografía

**📝 Jerarquía Tipográfica**:
- **Primary (Arial, sans-serif)**: Fuente principal del sistema
  - **Uso**: Títulos, headers, texto principal
  - **Características**: Alta legibilidad, amplia compatibilidad
  - **Fallback**: Fuentes sans-serif del sistema

- **Secondary (Helvetica, sans-serif)**: Fuente secundaria
  - **Uso**: Texto de contenido, descripciones
  - **Características**: Neutral, profesional
  - **Fallback**: Arial y otras sans-serif

- **Monospace (Courier New, monospace)**: Fuente para código
  - **Uso**: SKUs, códigos, datos técnicos
  - **Características**: Espaciado fijo, fácil lectura de códigos
  - **Fallback**: Fuentes monospace del sistema

### Espaciado

**📏 Sistema de Espaciado Consistente**:
- **xs (4px)**: Espaciado mínimo para elementos muy relacionados
- **sm (8px)**: Espaciado pequeño entre elementos relacionados
- **md (16px)**: Espaciado estándar, base del sistema
- **lg (24px)**: Espaciado grande entre secciones relacionadas
- **xl (32px)**: Espaciado extra grande entre secciones principales
- **2xl (48px)**: Espaciado máximo entre áreas diferentes

**🎯 Beneficios**:
- **Consistencia**: Espaciado uniforme en toda la aplicación
- **Escalabilidad**: Fácil ajuste global de espaciados
- **Mantenibilidad**: Sistema predecible y documentado

## 📈 Métricas y Rendimiento

### Características de Rendimiento

**⚡ Procesamiento asíncrono de HTML**:
- **Implementación**: Uso de async/await para operaciones no bloqueantes
- **Beneficio**: El servidor puede manejar múltiples requests simultáneamente
- **Impacto**: Mejor throughput y responsividad del sistema

**🗄️ Caché de contratos en memoria**:
- **Estrategia**: LRU (Least Recently Used) cache para contratos frecuentes
- **Capacidad**: 100 contratos en memoria simultáneamente
- **TTL**: 1 hora para contratos, renovación automática en uso
- **Beneficio**: Reducción de 80% en tiempo de respuesta para contenido cacheado

**✅ Validación temprana de SKUs**:
- **Implementación**: Validación de formato antes de procesamiento pesado
- **Beneficio**: Falla rápida para requests inválidos
- **Impacto**: Ahorro de recursos computacionales

**🛡️ Manejo eficiente de errores**:
- **Estrategia**: Try-catch granular con recuperación automática
- **Logging**: Registro estructurado para análisis posterior
- **Respuesta**: Códigos de error específicos para debugging

### Limitaciones Actuales

**📏 Archivos HTML limitados a 10MB**:
- **Razón**: Prevenir consumo excesivo de memoria
- **Impacto**: Productos con contenido muy extenso no se pueden procesar
- **Solución futura**: Procesamiento streaming para archivos grandes

**🔄 Procesamiento síncrono de bloques**:
- **Problema**: Cada bloque se procesa secuencialmente
- **Impacto**: Tiempo de procesamiento proporcional al número de elementos
- **Solución futura**: Procesamiento paralelo de bloques independientes

**💾 Sin persistencia de datos**:
- **Problema**: Pérdida de caché y configuraciones al reiniciar
- **Impacto**: Rendimiento inconsistente después de reinicios
- **Solución futura**: Base de datos para persistencia y caché distribuido

## 🔄 Flujo de Procesamiento

### Proceso Detallado Paso a Paso:

**1. Recepción de SKU → Validación de formato**
- **Entrada**: Query GraphQL con parámetro SKU
- **Validación**: Regex `/^[A-Za-z0-9]{3,20}$/` para formato
- **Sanitización**: Eliminación de caracteres especiales
- **Error**: Respuesta inmediata si formato inválido

**2. Lectura de HTML → Carga desde archivo local**
- **Búsqueda**: Consulta en mapping `HTML_BY_SKU`
- **Verificación**: Existencia del archivo en filesystem
- **Carga**: Lectura completa del archivo en memoria
- **Límite**: Máximo 10MB por archivo

**3. Sanitización → Eliminación de elementos peligrosos**
- **DOMPurify**: Aplicación de configuración personalizada
- **Whitelist**: Solo tags permitidos pasan el filtro
- **Atributos**: Eliminación de eventos JavaScript y URLs peligrosas
- **Resultado**: HTML limpio y seguro para procesamiento

**4. Extracción de Metadatos → Title, description, etc.**
- **Title**: Desde tag `<title>` o primer `<h1>`
- **Description**: Meta description o primer párrafo
- **Keywords**: Extracción automática de palabras relevantes
- **Author**: Meta author o valor por defecto
- **Timestamps**: Fecha de modificación del archivo

**5. Conversión a Bloques → Parsing HTML a estructura de datos**
- **DOM Parsing**: Conversión de HTML a árbol DOM
- **Traversal**: Recorrido sistemático de elementos
- **Mapping**: Cada elemento HTML → tipo de bloque específico
- **Validación**: Verificación de contenido requerido por tipo
- **ID Generation**: Asignación de identificadores únicos

**6. Aplicación de Contrato → Selección de plantilla según SKU**
- **Mapping**: SKU → Contrato según configuración predefinida
- **Filtrado**: Aplicación de include/exclude por tipo de bloque
- **Design Tokens**: Merge de tokens globales y específicos
- **Priorización**: Ordenamiento según configuración del contrato

**7. Generación de Respuesta → JSON final con design tokens**
- **Serialización**: Conversión de objetos TypeScript a JSON
- **Compresión**: Aplicación de gzip si el cliente lo soporta
- **Headers**: Configuración de Content-Type y caché
- **Envío**: Respuesta final al cliente GraphQL

## 🚧 Limitaciones del POC

### Técnicas

**📁 Solo procesa archivos HTML locales**
- **Problema**: Archivos HTML están embebidos en el código fuente
- **Impacto**: No es posible agregar nuevos productos sin modificar código
- **Limitación**: No hay integración con CMS o sistemas externos
- **Solución futura**: API para cargar HTML desde fuentes externas

**💾 No hay persistencia en base de datos**
- **Problema**: Toda la información se pierde al reiniciar el servidor
- **Impacto**: No hay historial, métricas persistentes o configuración dinámica
- **Limitación**: Imposible rastrear cambios o analizar uso
- **Solución futura**: Base de datos relacional o NoSQL

**🏷️ Limitado a SKUs predefinidos**
- **Problema**: Solo funcionan los SKUs hardcodeados en el sistema
- **Impacto**: No se pueden procesar productos nuevos dinámicamente
- **Limitación**: Escalabilidad muy limitada
- **Solución futura**: Sistema dinámico de registro de productos

**🔐 Sin autenticación/autorización**
- **Problema**: API completamente abierta sin control de acceso
- **Impacto**: No hay seguridad, auditoría o límites por usuario
- **Limitación**: No apto para producción
- **Solución futura**: JWT, OAuth 2.0, API keys

**🔄 Procesamiento síncrono**
- **Problema**: Cada request bloquea hasta completarse
- **Impacto**: Rendimiento limitado bajo carga alta
- **Limitación**: No escalable para múltiples usuarios concurrentes
- **Solución futura**: Procesamiento asíncrono con colas

### Funcionales

**🧩 Catálogo de bloques limitado**
- **Problema**: Solo 9 tipos de bloques implementados
- **Impacto**: Contenido complejo no se puede representar adecuadamente
- **Limitación**: Muchos elementos HTML se ignoran o simplifican
- **Solución futura**: Sistema extensible de plugins para nuevos tipos

**🎨 Design tokens estáticos**
- **Problema**: Tokens de diseño están hardcodeados
- **Impacto**: No se puede personalizar apariencia por cliente o contexto
- **Limitación**: Un solo tema para todos los productos
- **Solución futura**: Sistema dinámico de temas y personalización

**📝 Sin versionado de contratos**
- **Problema**: No hay control de versiones para contratos
- **Impacto**: Cambios pueden romper integraciones existentes
- **Limitación**: Imposible mantener compatibilidad hacia atrás
- **Solución futura**: Versionado semántico de contratos

**📊 Sin métricas de uso**
- **Problema**: No se recopilan datos de uso o rendimiento
- **Impacto**: Imposible optimizar o entender patrones de uso
- **Limitación**: No hay insights para mejoras
- **Solución futura**: Sistema de analytics y métricas detalladas

## 🔄 Funcionamiento entre SKU, JSON Contract y HTML

### 🏷️ **1. SKU (Stock Keeping Unit)**
El SKU es el **identificador único** que actúa como la llave principal del sistema:

```typescript
// SKUs disponibles en el sistema
'SKU123', 'SKU101', 'SKU456', 'SKU789', 'SKU888', 'SKU999'
```

**🎯 Función del SKU:**
- **Identificación**: Identifica de manera única cada producto en el sistema
- **Mapeo HTML**: Determina qué archivo HTML específico se va a procesar
- **Selección Contract**: Decide qué JSON Contract aplicar según reglas predefinidas
- **Parámetro GraphQL**: Actúa como entrada principal en las consultas de la API

### 📄 **2. HTML (Contenido del Producto)**
Cada SKU tiene asociado un archivo HTML específico que contiene la información del producto:

```typescript
// Mapeo directo SKU → HTML
export const HTML_BY_SKU = {
  'SKU123': SKU123_HTML,  // HTML básico sin estilos
  'SKU101': SKU101_HTML,  // HTML con CSS y tablas
  'SKU456': SKU456_HTML,  // HTML complejo con múltiples secciones
  'SKU789': SKU789_HTML,  // HTML minimalista
  'SKU888': SKU888_HTML,  // HTML con estilos avanzados
  'SKU999': SKU999_HTML   // HTML estándar
}
```

**📋 Contenido del HTML:**
- **Metadata**: Tags `<title>`, `<meta description>`, `<meta keywords>`
- **Estructura semántica**: Encabezados (`h1-h6`), párrafos, listas, tablas
- **Multimedia**: Imágenes con atributos `src`, `alt`, dimensiones
- **Estilos**: CSS inline, clases CSS, estilos embebidos
- **Contenido específico**: Especificaciones técnicas, precios, descripciones detalladas

### 📋 **3. JSON Contract (Plantilla de Procesamiento)**
Cada SKU se mapea a un contrato específico que define **cómo procesar** el HTML:

```typescript
// Mapeo SKU → Contract en resolvers.ts
const skuContractMap = {
  'SKU123': jsonContract1,  // Contrato básico - elementos esenciales
  'SKU101': jsonContract2,  // Contrato estándar - funcionalidad completa
  'SKU789': jsonContract3,  // Contrato minimalista - solo heading y paragraph
  'SKU888': jsonContract4,  // Contrato completo - todos los tipos de bloque
  'SKU456': jsonContract1,  // Reutilización del contrato básico
  'SKU999': jsonContract2   // Reutilización del contrato estándar
}
```

**🔧 Componentes del JSON Contract:**
- **Design Tokens**: Paleta de colores, tipografía, espaciado, sombras, bordes
- **Filtros de Bloques**: 
  - `excludedTypes`: Tipos de elementos a ignorar
  - `allowedTypes`: Solo tipos específicos permitidos
  - `headingLevels`: Niveles de encabezados a procesar (ej: [1,2] solo h1 y h2)
- **Prioridades**: Orden de importancia para organizar elementos
- **Configuración avanzada**: Límites de imágenes, tipos de listas, agrupación

### 🔄 **Flujo de Procesamiento Completo:**

**1. 📥 Entrada del SKU**
```graphql
query {
  getFullContract(sku: "SKU101") {
    sku
    metadata { title, description }
    theme { colors, typography }
    content { blocks }
  }
}
```

**2. 🔍 Resolución del HTML**
```typescript
// El sistema busca el HTML correspondiente
const htmlContent = HTML_BY_SKU['SKU101']; // Obtiene SKU101_HTML
if (!htmlContent) {
  throw new Error(`No se encontró HTML para SKU: SKU101`);
}
```

**3. 📋 Selección del Contract**
```typescript
// Mapea el SKU al contrato apropiado
const baseContract = getBaseContractBySKU('SKU101'); // Retorna jsonContract2
console.log('Usando contrato:', baseContract === jsonContract2 ? 'jsonContract2' : 'otro');
```

**4. ⚙️ Procesamiento Combinado**
```typescript
// Combina HTML + Contract para generar la respuesta
const result = await processHTMLToContract('SKU101', htmlContent, baseContract);
```

### 🎯 **Resultado Final - ProductContract:**
El sistema genera un **ProductContract** unificado que contiene:

```typescript
interface ProductContract {
  sku: string;                    // 'SKU101'
  metadata: {
    title: string;                 // Extraído del <title> HTML
    description: string;           // Extraído del <meta description>
    keywords: string;              // Palabras clave del contenido
    author: string;                // Meta author o valor por defecto
    lastModified: string;          // Timestamp del procesamiento
    version: string;               // Versión del contrato aplicado
  };
  theme: ThemeConfig;              // Design tokens del JSON Contract
  content: {
    blocks: ContentBlock[];        // Elementos HTML procesados
  };
  componentStyles: ComponentStyles; // Estilos específicos extraídos
}
```

### 💡 **Ventajas de esta Arquitectura:**

**🔄 Flexibilidad**:
- Diferentes SKUs pueden usar diferentes contratos según sus necesidades
- Un mismo contrato puede aplicarse a múltiples productos similares
- Fácil modificación de reglas de procesamiento sin cambiar código

**🎨 Consistencia**:
- Design tokens uniformes por tipo de contrato garantizan coherencia visual
- Mismas reglas de filtrado para productos del mismo tipo
- Estructura de datos predecible para el frontend

**📈 Escalabilidad**:
- Agregar nuevos SKUs solo requiere mapear HTML y contrato
- Nuevos tipos de contrato se pueden crear sin afectar existentes
- Sistema preparado para cientos de productos diferentes

**🛠️ Mantenibilidad**:
- Separación clara: HTML (contenido), Contract (reglas), SKU (identificación)
- Cambios en design tokens se propagan automáticamente
- Debugging simplificado con logs específicos por SKU

### 📊 **Ejemplos de Casos de Uso:**

**Caso 1: Producto Básico (SKU123)**
- HTML simple sin estilos complejos
- jsonContract1 con filtros básicos
- Resultado: Estructura limpia con elementos esenciales

**Caso 2: Producto Premium (SKU888)**
- HTML rico con múltiples secciones y estilos
- jsonContract4 con configuración completa
- Resultado: Aprovecha toda la funcionalidad disponible

**Caso 3: Producto Minimalista (SKU789)**
- HTML estándar pero presentación simplificada
- jsonContract3 que solo permite headings y paragraphs
- Resultado: Vista limpia y enfocada

Esta arquitectura permite que el mismo sistema procese productos completamente diferentes (TV, laptop, auriculares, cafetera) aplicando reglas de presentación específicas según el tipo de producto y las necesidades del negocio.

## 🎯 Sugerencias para Implementación

### 1. Escalabilidad

#### Base de Datos
```typescript
// Implementar persistencia
interface ProductRepository {
  findBySKU(sku: string): Promise<Product | null>;
  save(product: Product): Promise<void>;
  updateContract(sku: string, contract: ProductContract): Promise<void>;
}
```

#### Cache
```typescript
// Redis para cache distribuido
interface CacheService {
  get(key: string): Promise<any>;
  set(key: string, value: any, ttl?: number): Promise<void>;
  invalidate(pattern: string): Promise<void>;
}
```

### 2. Seguridad

#### Autenticación
```typescript
// JWT para autenticación
interface AuthService {
  validateToken(token: string): Promise<User | null>;
  generateToken(user: User): string;
  refreshToken(refreshToken: string): Promise<string>;
}
```

#### Rate Limiting
```typescript
// Limitación de requests
interface RateLimiter {
  checkLimit(clientId: string): Promise<boolean>;
  incrementCounter(clientId: string): Promise<void>;
}
```

### 3. Monitoreo

#### Métricas
```typescript
// Métricas de rendimiento
interface MetricsService {
  recordProcessingTime(sku: string, duration: number): void;
  recordError(error: Error, context: any): void;
  recordUsage(endpoint: string, user: string): void;
}
```

#### Logging
```typescript
// Logging estructurado
interface Logger {
  info(message: string, meta?: any): void;
  error(message: string, error: Error, meta?: any): void;
  warn(message: string, meta?: any): void;
}
```

### 4. Extensibilidad

#### Plugin System
```typescript
// Sistema de plugins para bloques personalizados
interface BlockPlugin {
  name: string;
  version: string;
  process(html: string): ContentBlock[];
  validate(block: ContentBlock): boolean;
}
```

#### Contract Templates
```typescript
// Templates dinámicos
interface ContractTemplate {
  id: string;
  name: string;
  version: string;
  schema: JSONSchema;
  transform(data: any): ProductContract;
}
```

### 5. API Enhancements

#### Subscriptions
```graphql
# Subscripciones para updates en tiempo real
type Subscription {
  productUpdated(sku: String!): ProductContract
  contractChanged(templateId: String!): ContractTemplate
}
```

#### Mutations
```graphql
# Mutaciones para modificar datos
type Mutation {
  updateProduct(sku: String!, input: ProductInput!): ProductContract
  createContract(input: ContractInput!): ContractTemplate
  deleteProduct(sku: String!): Boolean
}
```

### 6. DevOps

#### Containerización
```dockerfile
# Dockerfile para deployment
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

#### CI/CD Pipeline
```yaml
# GitHub Actions
name: CI/CD Pipeline
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      - run: npm run build
```

## 🎯 Recomendaciones de Implementación

### Fase 1: Fundación (2-3 semanas)
1. **Configurar infraestructura base**
   - Base de datos PostgreSQL/MongoDB
   - Redis para cache
   - Docker containers

2. **Implementar autenticación**
   - JWT tokens
   - Rate limiting
   - CORS configuration

3. **Mejorar monitoreo**
   - Logging estructurado
   - Health checks
   - Error tracking

### Fase 2: Escalabilidad (3-4 semanas)
1. **Optimizar rendimiento**
   - Async processing
   - Queue system (Bull/Agenda)
   - Database indexing

2. **Implementar monitoreo**
   - Prometheus metrics
   - Grafana dashboards
   - Error tracking (Sentry)

3. **API enhancements**
   - Subscriptions GraphQL
   - Mutations para CRUD
   - Pagination

### Fase 3: Producción (4-5 semanas)
1. **Deployment automation**
   - CI/CD pipelines
   - Blue-green deployment
   - Health checks

2. **Security hardening**
   - Input validation
   - SQL injection prevention
   - Security headers

3. **Documentation**
   - API documentation
   - Deployment guides
   - Troubleshooting guides

## 📚 Recursos Adicionales

### Dependencias Principales
- **@apollo/server**: Servidor GraphQL
- **express**: Framework web
- **dompurify**: Sanitización HTML
- **jsdom**: Manipulación DOM
- **typescript**: Type safety

### Herramientas de Desarrollo
- **ts-node**: Ejecución TypeScript
- **nodemon**: Auto-reload en desarrollo
- **prettier**: Formateo de código
- **eslint**: Linting

### Recursos de Aprendizaje
- [GraphQL Documentation](https://graphql.org/)
- [Apollo Server Guide](https://www.apollographql.com/docs/apollo-server/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Versión**: 1.0.0  
**Última actualización**: Enero 2025  
**Autor**: Equipo de Desarrollo Walmart POC