import { ContentBlock } from '../types/contract';

// Función para generar IDs únicos
function generateId(): string {
  return `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Factory para crear bloque de encabezado
export function createHeadingBlock(
  text: string,
  level: 1 | 2 | 3 | 4 | 5 | 6 = 1,
  anchor?: string,
): ContentBlock {
  return {
    id: generateId(),
    type: 'heading',
    data: { text, level, anchor },
  };
}

// Factory para crear bloque de párrafo
export function createParagraphBlock(
  text: string,
  alignment: 'left' | 'center' | 'right' | 'justify' = 'left',
): ContentBlock {
  return {
    id: generateId(),
    type: 'paragraph',
    data: { text, alignment },
  };
}

// Factory para crear bloque de markdown
export function createMarkdownBlock(
  content: string,
): ContentBlock {
  return {
    id: generateId(),
    type: 'markdown',
    data: { content },
  };
}

// Factory para crear bloque de imagen
export function createImageBlock(
  src: string,
  alt: string,
  caption?: string,
  width?: number,
  height?: number,
): ContentBlock {
  return {
    id: generateId(),
    type: 'image',
    data: { src, alt, caption, width, height },
   
  };
}

// Factory para crear bloque de galería
export function createGalleryBlock(
  images: { src: string; alt: string; caption?: string }[],
  layout: 'grid' | 'carousel' | 'masonry' = 'grid',
): ContentBlock {
  return {
    id: generateId(),
    type: 'gallery',
    data: { images, layout },
  
  };
}

// Factory para crear bloque de video
export function createVideoBlock(
  src: string,
  poster?: string,
  caption?: string,
  autoplay: boolean = false,
  controls: boolean = true,
): ContentBlock {
  return {
    id: generateId(),
    type: 'video',
    data: { src, poster, caption, autoplay, controls },
   
  };
}

// Factory para crear bloque de lista
export function createListBlock(
  items: string[],
  listType: 'ordered' | 'unordered' = 'unordered',
): ContentBlock {
  return {
    id: generateId(),
    type: 'list',
    data: { items, listType },
   
  };
}

// Factory para crear bloque de especificaciones
export function createSpecsBlock(
  specifications: { label: string; value: string }[],
): ContentBlock {
  return {
    id: generateId(),
    type: 'specs',
    data: { specifications },
    
  };
}

// Factory para crear bloque de CTA
export function createCTABlock(
  text: string,
  url: string,
  variant: 'primary' | 'secondary' | 'outline' = 'primary',
  target: '_blank' | '_self' = '_self',
): ContentBlock {
  return {
    id: generateId(),
    type: 'cta',
    data: { text, url, variant, target },
    
  };
}

// Factory para crear bloque de acordeón
export function createAccordionBlock(
  items: { title: string; content: string; expanded?: boolean }[],
): ContentBlock {
  return {
    id: generateId(),
    type: 'accordion',
    data: { items },
    
  };
}

// Catálogo de bloques disponibles
export const blockCatalog = {
  heading: createHeadingBlock,
  paragraph: createParagraphBlock,
  markdown: createMarkdownBlock,
  image: createImageBlock,
  gallery: createGalleryBlock,
  video: createVideoBlock,
  list: createListBlock,
  specs: createSpecsBlock,
  cta: createCTABlock,
  accordion: createAccordionBlock
};

// Función para validar un bloque
export function validateBlock(block: ContentBlock): boolean {
  if (!block.id || !block.type || !block.data) {
    return false;
  }

  switch (block.type) {
    case 'heading':
      return !!(block.data.text && block.data.level >= 1 && block.data.level <= 6);
    
    case 'paragraph':
      return !!block.data.text;
    
    case 'markdown':
      return !!block.data.content;
    
    case 'image':
      return !!(block.data.src && block.data.alt);
    
    case 'gallery':
      return !!(block.data.images && block.data.images.length > 0);
    
    case 'video':
      return !!block.data.src;
    
    case 'list':
      return !!(block.data.items && block.data.items.length > 0);
    
    case 'specs':
      return !!(block.data.specifications && block.data.specifications.length > 0);
    
    case 'cta':
      return !!(block.data.text && block.data.url);
    
    case 'accordion':
      return !!(block.data.items && block.data.items.length > 0);
    
    default:
      return false;
  }
}