import { ProductContract, ComponentStyles, ContentBlock } from '../types/contract';
import { sanitizeHTML, htmlToBlocks, sanitizeSKU, validateSKU, extractComponentStyles } from './htmlSanitizer';

import { getHTMLBySKU } from '../html/htmls';


export const jsonScalarResolver = {
  JSON: {
    serialize: (value: any) => value,
    parseValue: (value: any) => value,
    parseLiteral: (ast: any) => {
      switch (ast.kind) {
        case 'StringValue':
        case 'BooleanValue':
        case 'IntValue':
        case 'FloatValue':
          return ast.value;
        case 'ObjectValue':
          return ast.fields.reduce((acc: any, field: any) => {
            acc[field.name.value] = field.value;
            return acc;
          }, {});
        case 'ListValue':
          return ast.values.map((value: any) => value);
        default:
          return null;
      }
    }
  }
};

// Resolver para el tipo JSON personalizado
// Función para extraer metadata del HTML según la configuración del contrato
export function extractMetadataFromHTML(htmlContent: string, metadataFields: string[]): Record<string, string> {
  const metadata: Record<string, string> = {};

  metadataFields.forEach(field => {
    switch (field) {
      case 'title':
        // Extraer del tag title o del primer h1 usando regex
        const titleMatch = htmlContent.match(/<title[^>]*>([^<]*)<\/title>/i) ||
          htmlContent.match(/<h1[^>]*>([^<]*)<\/h1>/i);
        metadata[field] = titleMatch ? titleMatch[1].trim() : '';
        break;

      case 'description':
        // Extraer de meta description o del primer párrafo
        const descMatch = htmlContent.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
          htmlContent.match(/<p[^>]*>([^<]*)<\/p>/i);
        metadata[field] = descMatch ? descMatch[1].trim() : '';
        break;

      case 'keywords':
        // Extraer de meta keywords
        const keywordsMatch = htmlContent.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']*)["']/i);
        metadata[field] = keywordsMatch ? keywordsMatch[1].trim() : '';
        break;

      case 'author':
        // Extraer de meta author
        const authorMatch = htmlContent.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']*)["']/i);
        metadata[field] = authorMatch ? authorMatch[1].trim() : 'Walmart';
        break;

      case 'terms':
        // Extraer términos relevantes del contenido de texto
        const textContent = htmlContent.replace(/<[^>]*>/g, ' ').toLowerCase();
        const words = textContent.match(/\b\w{4,}\b/g) || [];
        const uniqueWords = [...new Set(words)].slice(0, 10); // Top 10 palabras únicas
        metadata[field] = uniqueWords.join(', ');
        break;

      default:
        metadata[field] = '';
    }
  });

  return metadata;
}

// Función para leer archivo HTML por SKU
// Función para generar HTML desde variables parametrizadas
export function generateHTMLFromTemplate(sku: string,): string | null {
  try {
    const sanitizedSKU = sanitizeSKU(sku);

    if (!validateSKU(sanitizedSKU)) {
      throw new Error(`SKU inválido: ${sku}`);
    }

    // Buscar HTML pre-generado por SKU
    const html = getHTMLBySKU(sanitizedSKU.toUpperCase());

    if (html) {
      console.log(`HTML encontrado para SKU ${sku}`);
      return html;
    }

    return html

  } catch (error) {
    console.error(`Error generando HTML para SKU ${sku}:`, error);
    return null;
  }
}

// Función de compatibilidad que reemplaza readHTMLFile
export async function readHTMLFile(sku: string): Promise<string | null> {
  // Ahora usa templates en lugar de archivos, usando automáticamente el templateType de la configuración
  return generateHTMLFromTemplate(sku);
}

// Función para procesar HTML y crear contrato
export async function processHTMLToContract(sku: string, htmlContent: string, baseContract: any): Promise<ProductContract> {
  try {
    // Extraer estilos por componente ANTES de la sanitización
    const componentStyles: ComponentStyles = extractComponentStyles(htmlContent);
    console.log(`HTML: ${htmlContent}`)
    const sanitizedHTML = sanitizeHTML(htmlContent);
    console.log(`HTML sanitizado: ${sanitizedHTML}`);
    const allBlocks = htmlToBlocks(sanitizedHTML);
    console.log(`Bloques extraídos: ${allBlocks}`);

    // Obtener configuración de bloques para el tipo de contrato
    const blockConfig = baseContract.blocks
    console.log(`Block Config:`, blockConfig);

    // Extraer metadata según la configuración del contrato base
    const metadata = extractMetadataFromHTML(htmlContent, baseContract.metadata || []);
    console.log(`Metadata extraído:`, metadata);

    // Aplicar filtros según la configuración del contrato
    const filteredBlocks = applyBlockFiltersAndPriority(allBlocks, blockConfig);
    
    console.log(`Bloques finales después de filtrado:`, filteredBlocks.length);

    const contractComplete = {
      sku,
      metadata,
      theme: baseContract.designTokens,
      componentStyles,
      content: {
        blocks: filteredBlocks
      }
    }

    return {
      ...contractComplete,
      metadata: {
        ...contractComplete.metadata,
        lastModified: new Date().toISOString(),
        version: '1.0.0'
      }
    };
  } catch (error) {
    console.error(`Error procesando HTML para SKU ${sku}:`, error);
    throw error;
  }
}



// Resolver para la unión ContentBlock
export const contentBlockResolver = {
  __resolveType(obj: any) {
    switch (obj.type) {
      case 'heading':
        return 'HeadingBlock';
      case 'paragraph':
        return 'ParagraphBlock';
      case 'markdown':
        return 'MarkdownBlock';
      case 'image':
        return 'ImageBlock';
      case 'gallery':
        return 'GalleryBlock';
      case 'video':
        return 'VideoBlock';
      case 'list':
        return 'ListBlock';
      case 'specs':
        return 'SpecsBlock';
      case 'cta':
        return 'CTABlock';
      case 'accordion':
        return 'AccordionBlock';
      default:
        return null;
    }
  }
};

// Resolvers para mapear tipos de enum
export const headingBlockResolver = {
  type: () => 'HEADING'
};

export const paragraphBlockResolver = {
  type: () => 'PARAGRAPH'
};

export const markdownBlockResolver = {
  type: () => 'MARKDOWN'
};

export const imageBlockResolver = {
  type: () => 'IMAGE'
};

export const galleryBlockResolver = {
  type: () => 'GALLERY'
};

export const videoBlockResolver = {
  type: () => 'VIDEO'
};

export const listBlockResolver = {
  type: () => 'LIST'
};

export const specsBlockResolver = {
  type: () => 'SPECS'
};

export const ctaBlockResolver = {
  type: () => 'CTA'
};

export const accordionBlockResolver = {
  type: () => 'ACCORDION'
};

// Resolvers para mapear campos anidados
export const fontSizeResolver = {
  xl2: (parent: any) => parent['2xl'],
  xl3: (parent: any) => parent['3xl'],
  xl4: (parent: any) => parent['4xl']
};

export const spacingTokensResolver = {
  xl2: (parent: any) => parent['2xl'],
  xl3: (parent: any) => parent['3xl'],
  xl4: (parent: any) => parent['4xl']
};

export const breakpointTokensResolver = {
  xl2: (parent: any) => parent['2xl']
};

/**
 * Aplica filtros y prioridades a una lista de bloques según la configuración del contrato
 * @param blocks - Lista de bloques a filtrar
 * @param blockConfig - Configuración de filtros y prioridades del contrato
 * @returns Lista de bloques filtrados y ordenados
 */
export function applyBlockFiltersAndPriority(blocks: ContentBlock[], blockConfig?: any): ContentBlock[] {
  let filteredBlocks = blocks;
  
  // Aplicar filtros del contrato si están definidos
  if (blockConfig?.filter) {
    const filter = blockConfig.filter;
    
    // Filtrar por tipos excluidos
    if (filter.excludedTypes && filter.excludedTypes.length > 0) {
      filteredBlocks = filteredBlocks.filter(block => 
        !filter.excludedTypes.includes(block.type)
      );
      console.log(`Bloques después de excluir tipos ${filter.excludedTypes}:`, filteredBlocks.length);
    }
    
    // Filtrar por tipos permitidos (solo si está definido)
    if (filter.allowedTypes && filter.allowedTypes.length > 0) {
      filteredBlocks = filteredBlocks.filter(block => 
        filter.allowedTypes.includes(block.type)
      );
      console.log(`Bloques después de permitir solo tipos ${filter.allowedTypes}:`, filteredBlocks.length);
    }
    
    // Filtrar niveles de encabezados
    if (filter.headingLevels && filter.headingLevels.length > 0) {
      filteredBlocks = filteredBlocks.filter(block => {
        if (block.type === 'heading' && block.level) {
          return filter.headingLevels.includes(block.level);
        }
        return true; // Mantener bloques que no son headings
      });
      console.log(`Bloques después de filtrar niveles de heading ${filter.headingLevels}:`, filteredBlocks.length);
    }
    
    // Filtrar índices de imágenes
    if (filter.imageIndices && filter.imageIndices.length > 0) {
      let imageCount = 0;
      filteredBlocks = filteredBlocks.filter(block => {
        if (block.type === 'image') {
          const shouldInclude = filter.imageIndices.includes(imageCount);
          imageCount++;
          return shouldInclude;
        }
        return true; // Mantener bloques que no son imágenes
      });
      console.log(`Bloques después de filtrar índices de imágenes ${filter.imageIndices}:`, filteredBlocks.length);
    }
    
    // Filtrar tipos de listas
    if (filter.listTypes && filter.listTypes.length > 0) {
      filteredBlocks = filteredBlocks.filter(block => {
        if (block.type === 'list' && block.listType) {
          return filter.listTypes.includes(block.listType);
        }
        return true; // Mantener bloques que no son listas
      });
      console.log(`Bloques después de filtrar tipos de lista ${filter.listTypes}:`, filteredBlocks.length);
    }
  }
  
  // Aplicar prioridades si están definidas
  if (blockConfig?.priority && blockConfig.priority.length > 0) {
    filteredBlocks.sort((a, b) => {
      const priorityA = blockConfig.priority.indexOf(a.type);
      const priorityB = blockConfig.priority.indexOf(b.type);
      
      // Si un tipo no está en la lista de prioridades, va al final
      const finalPriorityA = priorityA === -1 ? blockConfig.priority.length : priorityA;
      const finalPriorityB = priorityB === -1 ? blockConfig.priority.length : priorityB;
      
      return finalPriorityA - finalPriorityB;
    });
    console.log(`Bloques después de aplicar prioridades:`, filteredBlocks.map(b => b.type));
  }
  
  return filteredBlocks;
}