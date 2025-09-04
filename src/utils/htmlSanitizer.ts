import { ContentBlock } from '../types/contract';

// Interfaz para estilos extraídos
export interface ExtractedStyles {
  [selector: string]: {
    [property: string]: string | CSSObject;
  };
}

export interface CSSObject {
  [selector: string]: {
    [property: string]: string;
  };
}

// Función para convertir CSS string a objeto
function parseCSSToObject(cssString: string): CSSObject {
  const cssObject: CSSObject = {};
  
  // Limpiar el CSS y dividir por reglas
  const cleanCSS = cssString.replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\//g, '').trim();
  const rules = cleanCSS.split('}').filter(rule => rule.trim());
  
  rules.forEach(rule => {
    const [selector, declarations] = rule.split('{');
    if (selector && declarations) {
      const cleanSelector = selector.trim();
      const properties: { [key: string]: string } = {};
      
      declarations.split(';').forEach(declaration => {
        const [property, value] = declaration.split(':');
        if (property && value) {
          properties[property.trim()] = value.trim();
        }
      });
      
      if (Object.keys(properties).length > 0) {
        cssObject[cleanSelector] = properties;
      }
    }
  });
  
  return cssObject;
}

export interface ComponentStyles {
  [componentType: string]: ExtractedStyles;
}

// Configuración del sanitizador usando APIs nativas
const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p', 'div', 'span',
  'img', 'picture', 'source',
  'video', 'audio',
  'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'td', 'th',
  'a', 'button',
  'details', 'summary',
  'strong', 'em', 'b', 'i',
  'br', 'hr'
];

const ALLOWED_ATTR = [
  'src', 'alt', 'href', 'title',
  'width', 'height',
  'controls', 'autoplay', 'poster',
  'type', 'start'
];

const FORBIDDEN_TAGS = ['script', 'style', 'link', 'meta'];
const FORBIDDEN_ATTR = ['style', 'class', 'id', 'onclick', 'onload', 'onerror'];

// Función para extraer estilos por componente antes de la sanitización
export function extractComponentStyles(html: string): ComponentStyles {
  const componentStyles: ComponentStyles = {};
  
  // Extraer estilos inline usando regex
  const styleRegex = /style\s*=\s*["']([^"']*)["']/gi;
  let match;
  let index = 0;
  
  while ((match = styleRegex.exec(html)) !== null) {
    const styleContent = match[1];
    const elementId = `element_${index}`;
    
    if (!componentStyles['inline']) {
      componentStyles['inline'] = {};
    }
    
    componentStyles['inline'][elementId] = {};
    
    // Parsear estilos inline
    const styles = styleContent.split(';').filter(style => style.trim());
    styles.forEach(style => {
      const [property, value] = style.split(':').map(s => s.trim());
      if (property && value) {
        componentStyles['inline'][elementId][property] = value;
      }
    });
    
    index++;
  }
  
  // Extracción de estilos usando expresiones regulares
  
  // Extraer estilos de <style> tags usando regex
  const styleMatches = html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi);
  if (styleMatches) {
    styleMatches.forEach((styleTag, index) => {
      const cssContent = styleTag.replace(/<\/?style[^>]*>/gi, '').trim();
      
      if (cssContent) {
        if (!componentStyles['css_rules']) {
          componentStyles['css_rules'] = {};
        }
        
        const cleanCSS = cssContent.trim().replace(/\n\s*/g, ' ').replace(/\s+/g, ' ');
        componentStyles['css_rules'][`style_block_${index}`] = {
          'raw_css': cleanCSS,
          'css_object': parseCSSToObject(cleanCSS)
        };
      }
    });
  }
  
  // Extraer clases CSS utilizadas
  const extractClasses = (selector: string, componentType: string) => {
    const regex = new RegExp(`<${selector}[^>]*class=["']([^"']*)["'][^>]*>`, 'gi');
    let match;
    while ((match = regex.exec(html)) !== null) {
      const classAttr = match[1];
      
      if (classAttr) {
        if (!componentStyles[componentType]) {
          componentStyles[componentType] = {};
        }
        
        const elementId = `${componentType}_${html.split(match[0]).length - 1}`;
        if (!componentStyles[componentType][elementId]) {
          componentStyles[componentType][elementId] = {};
        }
        
        componentStyles[componentType][elementId]['css_classes'] = classAttr;
      }
    }
  };
  
  // Extraer clases de diferentes componentes
  extractClasses('h1, h2, h3, h4, h5, h6', 'heading');
  extractClasses('p', 'paragraph');
  extractClasses('img', 'image');
  extractClasses('video', 'video');
  extractClasses('ul, ol', 'list');
  extractClasses('table', 'table');
  extractClasses('a', 'link');
  extractClasses('div', 'container');
  extractClasses('span', 'text');
  
  return componentStyles;
}

// Función principal para sanitizar HTML usando regex y string manipulation
export function sanitizeHTML(html: string): string {
  let sanitized = html;
  
  // Remover tags prohibidos
  FORBIDDEN_TAGS.forEach(tag => {
    const regex = new RegExp(`<${tag}[^>]*>.*?<\/${tag}>`, 'gis');
    sanitized = sanitized.replace(regex, '');
    // También remover tags auto-cerrados
    const selfClosingRegex = new RegExp(`<${tag}[^>]*\/>`, 'gi');
    sanitized = sanitized.replace(selfClosingRegex, '');
  });
  
  // Remover tags no permitidos
  const tagRegex = /<(\/?)(\w+)[^>]*>/g;
  sanitized = sanitized.replace(tagRegex, (match, _, tagName) => {
    if (ALLOWED_TAGS.includes(tagName.toLowerCase())) {
      // Limpiar atributos del tag permitido
      return cleanAttributes(match);
    }
    return ''; // Remover tag no permitido
  });
  
  return sanitized;
}

// Función auxiliar para limpiar atributos
function cleanAttributes(tagString: string): string {
  // Extraer el nombre del tag
  const tagMatch = tagString.match(/<\/?([\w]+)/i);
  if (!tagMatch) return tagString;
  
  const tagName = tagMatch[1];
  const isClosing = tagString.startsWith('</');
  
  if (isClosing) {
    return tagString; // Los tags de cierre no tienen atributos
  }
  
  // Extraer atributos permitidos
  const attrRegex = /(\w+)\s*=\s*["']([^"']*)["']/g;
  const allowedAttrs: string[] = [];
  let match;
  
  while ((match = attrRegex.exec(tagString)) !== null) {
    const attrName = match[1].toLowerCase();
    const attrValue = match[2];
    
    if (ALLOWED_ATTR.includes(attrName) && !FORBIDDEN_ATTR.includes(attrName)) {
      allowedAttrs.push(`${attrName}="${attrValue}"`);
    }
  }
  
  const isSelfClosing = tagString.endsWith('/>');
  const attrsString = allowedAttrs.length > 0 ? ' ' + allowedAttrs.join(' ') : '';
  
  return `<${tagName}${attrsString}${isSelfClosing ? ' />' : '>'}`;
}

// Función para generar IDs únicos
function generateId(): string {
  return `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Función para convertir HTML sanitizado a bloques JSON
export function htmlToBlocks(sanitizedHTML: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  
  // Procesar encabezados
  const headingRegex = /<(h[1-6])[^>]*>([^<]*)<\/h[1-6]>/gi;
  let match;
  while ((match = headingRegex.exec(sanitizedHTML)) !== null) {
    const level = parseInt(match[1].charAt(1)) as 1 | 2 | 3 | 4 | 5 | 6;
    const text = match[2].trim();
    if (text) {
      blocks.push({
        id: generateId(),
        type: 'heading',
        level: level, // Propiedad directa para filtrado
        data: { level, text },
        metadata: {}
      });
    }
  }
  
  // Procesar párrafos
  const paragraphRegex = /<p[^>]*>([^<]*)<\/p>/gi;
  while ((match = paragraphRegex.exec(sanitizedHTML)) !== null) {
    const text = match[1].trim();
    if (text) {
      blocks.push({
        id: generateId(),
        type: 'paragraph',
        data: { text, alignment: 'left' },
        metadata: {}
      });
    }
  }
  
  // Procesar imágenes
  const imageRegex = /<img[^>]*src\s*=\s*["']([^"']*)["'][^>]*>/gi;
  while ((match = imageRegex.exec(sanitizedHTML)) !== null) {
    const src = match[1];
    const altMatch = match[0].match(/alt\s*=\s*["']([^"']*)["']/i);
    const alt = altMatch ? altMatch[1] : '';
    const titleMatch = match[0].match(/title\s*=\s*["']([^"']*)["']/i);
    const caption = titleMatch ? titleMatch[1] : undefined;
    
    blocks.push({
      id: generateId(),
      type: 'image',
      data: { src, alt, caption },
      metadata: {}
    });
  }
  
  // Procesar videos
  const videoRegex = /<video[^>]*src\s*=\s*["']([^"']*)["'][^>]*>/gi;
  while ((match = videoRegex.exec(sanitizedHTML)) !== null) {
    const src = match[1];
    const posterMatch = match[0].match(/poster\s*=\s*["']([^"']*)["']/i);
    const poster = posterMatch ? posterMatch[1] : undefined;
    const controls = match[0].includes('controls');
    const autoplay = match[0].includes('autoplay');
    
    blocks.push({
      id: generateId(),
      type: 'video',
      data: { src, poster, autoplay, controls },
      metadata: {}
    });
  }
  
  // Procesar listas
  const listRegex = /<(ul|ol)[^>]*>([\s\S]*?)<\/(ul|ol)>/gi;
  while ((match = listRegex.exec(sanitizedHTML)) !== null) {
    const listType = match[1].toLowerCase() === 'ol' ? 'ordered' : 'unordered';
    const listContent = match[2];
    const items: string[] = [];
    
    const liRegex = /<li[^>]*>([^<]*)<\/li>/gi;
    let liMatch;
    while ((liMatch = liRegex.exec(listContent)) !== null) {
      const text = liMatch[1].trim();
      if (text) {
        items.push(text);
      }
    }
    
    if (items.length > 0) {
      blocks.push({
        id: generateId(),
        type: 'list',
        listType: listType as 'ordered' | 'unordered', // Propiedad directa para filtrado
        data: { items, listType },
        metadata: {}
      });
    }
  }
  
  // Procesar tablas como especificaciones
  const tableRegex = /<table[^>]*>([\s\S]*?)<\/table>/gi;
  while ((match = tableRegex.exec(sanitizedHTML)) !== null) {
    const tableContent = match[1];
    const specifications: { label: string; value: string }[] = [];
    
    const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let rowMatch;
    while ((rowMatch = rowRegex.exec(tableContent)) !== null) {
      const rowContent = rowMatch[1];
      const cellRegex = /<(td|th)[^>]*>([^<]*)<\/(td|th)>/gi;
      const cells: string[] = [];
      
      let cellMatch;
      while ((cellMatch = cellRegex.exec(rowContent)) !== null) {
        cells.push(cellMatch[2].trim());
      }
      
      if (cells.length >= 2) {
        const label = cells[0];
        const value = cells[1];
        if (label && value) {
          specifications.push({ label, value });
        }
      }
    }
    
    if (specifications.length > 0) {
      blocks.push({
        id: generateId(),
        type: 'specs',
        data: { specifications },
        metadata: {}
      });
    }
  }
  
  // Procesar CTAs (enlaces y botones)
  const ctaRegex = /<(a|button)[^>]*>([^<]*)<\/(a|button)>/gi;
  while ((match = ctaRegex.exec(sanitizedHTML)) !== null) {
    const tagName = match[1].toLowerCase();
    const text = match[2].trim();
    
    if (text) {
      let url = '#';
      let target: '_blank' | '_self' = '_self';
      
      if (tagName === 'a') {
        const hrefMatch = match[0].match(/href\s*=\s*["']([^"']*)["']/i);
        if (hrefMatch) {
          url = hrefMatch[1];
        }
        const targetMatch = match[0].match(/target\s*=\s*["']([^"']*)["']/i);
        if (targetMatch && targetMatch[1] === '_blank') {
          target = '_blank';
        }
      }
      
      blocks.push({
        id: generateId(),
        type: 'cta',
        data: { text, url, variant: 'primary', target },
        metadata: {}
      });
    }
  }
  
  // Procesar acordeones
  const accordionRegex = /<details[^>]*>([\s\S]*?)<\/details>/gi;
  while ((match = accordionRegex.exec(sanitizedHTML)) !== null) {
    const detailsContent = match[1];
    const summaryMatch = detailsContent.match(/<summary[^>]*>([^<]*)<\/summary>/i);
    const summary = summaryMatch ? summaryMatch[1].trim() : 'Detalles';
    
    // Extraer contenido sin el summary
    const content = detailsContent.replace(/<summary[^>]*>.*?<\/summary>/i, '').trim();
    const expanded = match[0].includes('open');
    
    const items = [{
      title: summary,
      content: content,
      expanded: expanded
    }];
    
    blocks.push({
      id: generateId(),
      type: 'accordion',
      data: { items },
      metadata: {}
    });
  }
  
  // Procesar galerías (múltiples imágenes consecutivas)
  return processImageGalleries(blocks);
}

// Procesar galerías de imágenes
function processImageGalleries(blocks: ContentBlock[]): ContentBlock[] {
  const result: ContentBlock[] = [];
  let imageBuffer: ContentBlock[] = [];
  
  for (const block of blocks) {
    if (block.type === 'image') {
      imageBuffer.push(block);
    } else {
      // Si hay múltiples imágenes consecutivas, crear una galería
      if (imageBuffer.length > 1) {
        const images = imageBuffer.map(img => ({
          src: (img as any).src,
          alt: (img as any).alt,
          caption: (img as any).caption
        }));
        result.push({
          id: generateId(),
          type: 'gallery',
          data: { images },
          metadata: {}
        });
      } else if (imageBuffer.length === 1) {
        result.push(imageBuffer[0]);
      }
      
      imageBuffer = [];
      result.push(block);
    }
  }
  
  // Procesar imágenes restantes
  if (imageBuffer.length > 1) {
    const images = imageBuffer.map(img => ({
      src: (img as any).src,
      alt: (img as any).alt,
      caption: (img as any).caption
    }));
    result.push({
      id: generateId(),
      type: 'gallery',
      data: { images },
      metadata: {}
    });
  } else if (imageBuffer.length === 1) {
    result.push(imageBuffer[0]);
  }
  
  return result;
}

// Función para sanitizar SKU
export function sanitizeSKU(sku: string): string {
  // Remover caracteres especiales y espacios
  return sku.replace(/[^a-zA-Z0-9-_]/g, '').trim();
}

// Función para validar SKU
export function validateSKU(sku: string): boolean {
  const sanitized = sanitizeSKU(sku);
  return sanitized.length > 0 && sanitized.length <= 50;
}