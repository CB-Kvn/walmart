# Walmart GraphQL HTML Processor

API GraphQL para procesar archivos HTML locales y convertirlos a un contrato JSON neutro sin estilos ni JavaScript.

## 🚀 Características

- **GraphQL API** con Apollo Server
- **Sanitización de HTML** que elimina estilos y scripts
- **Contrato JSON neutro** con catálogo de bloques nativos
- **Design tokens** y theming con TypeScript
- **Validación de SKU** y manejo de errores
- **TypeScript** para type safety

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# Ejecutar en desarrollo
npm run dev

# Ejecutar en producción
npm start
```

## 🏗️ Estructura del Proyecto

```
src/
├── types/
│   └── contract.ts          # Tipos TypeScript del contrato JSON
├── theme/
│   └── designTokens.ts      # Design tokens y theming
├── blocks/
│   └── blockCatalog.ts      # Catálogo de bloques nativos
├── utils/
│   └── htmlSanitizer.ts     # Sanitización y conversión HTML
├── graphql/
│   ├── schema.ts            # Esquema GraphQL
│   └── resolvers.ts         # Resolvers GraphQL
└── index.ts                 # Servidor principal
```

## 🎯 Uso

### 1. Colocar archivos HTML

Coloca tus archivos HTML en la carpeta `html-files/` con el nombre del SKU:

```
html-files/
├── SKU123.html
├── ABC456.html
└── product-XYZ789.html
```

### 2. Iniciar el servidor

```bash
npm run dev
```

El servidor estará disponible en:
- **GraphQL Playground**: http://localhost:4000/graphql
- **Health Check**: http://localhost:4000/health
- **API Info**: http://localhost:4000/

### 3. Realizar consultas GraphQL

#### Obtener producto por SKU

```graphql
query GetProduct($sku: String!) {
  getProduct(sku: $sku) {
    product {
      sku
      metadata {
        title
        description
        lastModified
        version
      }
      theme {
        designTokens {
          colors {
            primary
            secondary
          }
          typography {
            fontFamily {
              primary
            }
          }
        }
      }
      content {
        blocks {
          id
          type
          ... on HeadingBlock {
            level
            text
            anchor
          }
          ... on ParagraphBlock {
            text
            alignment
          }
          ... on ImageBlock {
            src
            alt
            caption
            width
            height
          }
          ... on GalleryBlock {
            images {
              src
              alt
              caption
            }
            layout
          }
          ... on VideoBlock {
            src
            poster
            caption
            autoplay
            controls
          }
          ... on ListBlock {
            listType
            items
          }
          ... on SpecsBlock {
            specifications {
              label
              value
            }
          }
          ... on CTABlock {
            text
            url
            variant
            target
          }
          ... on AccordionBlock {
            items {
              title
              content
              expanded
            }
          }
        }
      }
    }
    errors
  }
}
```

**Variables:**
```json
{
  "sku": "SKU123"
}
```

#### Obtener información del catálogo

```graphql
query GetCatalogInfo {
  getCatalogInfo {
    availableBlocks
    totalBlocks
    description
  }
}
```

#### Verificar estado del servicio

```graphql
query Health {
  health
}
```

## 🧱 Catálogo de Bloques Nativos

El sistema soporta los siguientes tipos de bloques:

### 1. **HeadingBlock** - Encabezados
- `level`: Nivel del encabezado (1-6)
- `text`: Texto del encabezado
- `anchor`: ID de anclaje opcional

### 2. **ParagraphBlock** - Párrafos
- `text`: Contenido del párrafo
- `alignment`: Alineación del texto

### 3. **MarkdownBlock** - Contenido Markdown
- `content`: Contenido en formato Markdown

### 4. **ImageBlock** - Imágenes
- `src`: URL de la imagen
- `alt`: Texto alternativo
- `caption`: Leyenda opcional
- `width/height`: Dimensiones opcionales

### 5. **GalleryBlock** - Galerías de imágenes
- `images`: Array de imágenes
- `layout`: Tipo de layout (grid, carousel, masonry)

### 6. **VideoBlock** - Videos
- `src`: URL del video
- `poster`: Imagen de preview
- `autoplay/controls`: Configuración de reproducción

### 7. **ListBlock** - Listas
- `listType`: Tipo de lista (ordered, unordered)
- `items`: Array de elementos

### 8. **SpecsBlock** - Especificaciones
- `specifications`: Array de pares label/value

### 9. **CTABlock** - Call to Action
- `text`: Texto del botón
- `url`: URL de destino
- `variant`: Estilo del botón
- `target`: Target del enlace

### 10. **AccordionBlock** - Acordeones
- `items`: Array de elementos expandibles

## 🎨 Design Tokens

El sistema incluye design tokens predefinidos para Walmart:

```typescript
// Colores
colors: {
  primary: '#0071ce',     // Azul Walmart
  secondary: '#ffc220',   // Amarillo Walmart
  accent: '#004c91',      // Azul oscuro
  // ...
}

// Tipografía
typography: {
  fontFamily: {
    primary: '"Bogle", "Helvetica Neue", Helvetica, Arial, sans-serif'
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    // ...
  }
}

// Espaciado, breakpoints, sombras, bordes...
```

## 🔒 Sanitización

El sistema sanitiza automáticamente el HTML:

- ✅ **Permitido**: Elementos semánticos (h1-h6, p, img, video, ul, ol, table, etc.)
- ❌ **Removido**: Scripts, estilos, clases CSS, IDs, eventos JavaScript
- 🧹 **Limpieza**: Atributos de estilo y comportamiento

## 🛠️ Configuración

### Variables de entorno

```bash
PORT=4000              # Puerto del servidor
HOST=localhost         # Host del servidor
NODE_ENV=development   # Entorno de ejecución
```

### Directorio HTML

Por defecto, los archivos HTML se buscan en `html-files/`. El sistema busca archivos con estos patrones:

- `{SKU}.html`
- `{sku}.html` (minúsculas)
- `{SKU}.html` (mayúsculas)
- `product-{SKU}.html`
- `{SKU}/index.html`

## 📝 Ejemplo de HTML de entrada

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <title>Producto Ejemplo - SKU123</title>
    <meta name="description" content="Descripción del producto">
</head>
<body>
    <h1>Producto Ejemplo</h1>
    <p>Esta es una descripción del producto.</p>
    <img src="/images/producto.jpg" alt="Imagen del producto" width="300">
    
    <h2>Especificaciones</h2>
    <table>
        <tr><td>Marca</td><td>Walmart</td></tr>
        <tr><td>Modelo</td><td>SKU123</td></tr>
    </table>
    
    <a href="#comprar">Comprar Ahora</a>
</body>
</html>
```

## 📊 Respuesta JSON resultante

```json
{
  "data": {
    "getProduct": {
      "product": {
        "sku": "SKU123",
        "metadata": {
          "title": "Producto Ejemplo - SKU123",
          "description": "Descripción del producto",
          "lastModified": "2024-01-15T10:30:00.000Z",
          "version": "1.0.0"
        },
        "theme": {
          "designTokens": {
            "colors": {
              "primary": "#0071ce",
              "secondary": "#ffc220"
            }
          }
        },
        "content": {
          "blocks": [
            {
              "id": "block_1642234567890_abc123",
              "type": "HEADING",
              "level": 1,
              "text": "Producto Ejemplo"
            },
            {
              "id": "block_1642234567891_def456",
              "type": "PARAGRAPH",
              "text": "Esta es una descripción del producto."
            },
            {
              "id": "block_1642234567892_ghi789",
              "type": "IMAGE",
              "src": "/images/producto.jpg",
              "alt": "Imagen del producto",
              "width": 300
            }
          ]
        }
      },
      "errors": []
    }
  }
}
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Test con coverage
npm run test:coverage
```

## 🚀 Deployment

```bash
# Build para producción
npm run build

# Ejecutar en producción
npm start
```

## 📄 Licencia

MIT License - ver archivo LICENSE para más detalles.

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

**Desarrollado para Walmart** 🛒