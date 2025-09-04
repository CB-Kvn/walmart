import {
  jsonScalarResolver,
  generateHTMLFromTemplate,
  readHTMLFile,
  processHTMLToContract,
  contentBlockResolver,
  headingBlockResolver,
  paragraphBlockResolver,
  markdownBlockResolver,
  imageBlockResolver,
  galleryBlockResolver,
  videoBlockResolver,
  listBlockResolver,
  specsBlockResolver,
  ctaBlockResolver,
  accordionBlockResolver,
  fontSizeResolver,
  spacingTokensResolver,
  breakpointTokensResolver,
  extractMetadataFromHTML,
  applyBlockFiltersAndPriority
} from './resolverUtils';

// Mock de dependencias
jest.mock('../html/htmls', () => ({
  getHTMLBySKU: jest.fn()
}));

jest.mock('./htmlSanitizer', () => ({
  sanitizeSKU: jest.fn((sku) => sku),
  validateSKU: jest.fn((sku) => sku.length >= 3 && sku.length <= 50 && /^[A-Za-z0-9]+$/.test(sku)),
  sanitizeHTML: jest.fn((html) => html),
  htmlToBlocks: jest.fn(() => []),
  extractComponentStyles: jest.fn(() => ({}))
}));

import { getHTMLBySKU } from '../html/htmls';
import { sanitizeSKU, validateSKU, sanitizeHTML, htmlToBlocks, extractComponentStyles } from './htmlSanitizer';

const mockGetHTMLBySKU = getHTMLBySKU as jest.MockedFunction<typeof getHTMLBySKU>;
const mockSanitizeSKU = sanitizeSKU as jest.MockedFunction<typeof sanitizeSKU>;
const mockValidateSKU = validateSKU as jest.MockedFunction<typeof validateSKU>;
const mockSanitizeHTML = sanitizeHTML as jest.MockedFunction<typeof sanitizeHTML>;
const mockHtmlToBlocks = htmlToBlocks as jest.MockedFunction<typeof htmlToBlocks>;
const mockExtractComponentStyles = extractComponentStyles as jest.MockedFunction<typeof extractComponentStyles>;

describe('resolverUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Pruebas para extractMetadataFromHTML
  describe('extractMetadataFromHTML', () => {

    test('debería extraer título del tag title', () => {
      const html = '<html><head><title>Producto Test</title></head><body></body></html>';
      const metadata = extractMetadataFromHTML(html, ['title']);
      expect(metadata.title).toBe('Producto Test');
    });

    test('debería extraer título del primer h1 si no hay tag title', () => {
      const html = '<html><body><h1>Título Principal</h1></body></html>';
      const metadata = extractMetadataFromHTML(html, ['title']);
      expect(metadata.title).toBe('Título Principal');
    });

    test('debería extraer descripción de meta description', () => {
      const html = '<html><head><meta name="description" content="Descripción del producto"></head></html>';
      const metadata = extractMetadataFromHTML(html, ['description']);
      expect(metadata.description).toBe('Descripción del producto');
    });

    test('debería extraer descripción del primer párrafo si no hay meta description', () => {
      const html = '<html><body><p>Este es el primer párrafo</p></body></html>';
      const metadata = extractMetadataFromHTML(html, ['description']);
      expect(metadata.description).toBe('Este es el primer párrafo');
    });

    test('debería extraer keywords de meta keywords', () => {
      const html = '<html><head><meta name="keywords" content="producto, walmart, compras"></head></html>';
      const metadata = extractMetadataFromHTML(html, ['keywords']);
      expect(metadata.keywords).toBe('producto, walmart, compras');
    });

    test('debería extraer author de meta author', () => {
      const html = '<html><head><meta name="author" content="Equipo Walmart"></head></html>';
      const metadata = extractMetadataFromHTML(html, ['author']);
      expect(metadata.author).toBe('Equipo Walmart');
    });

    test('debería usar "Walmart" como author por defecto', () => {
      const html = '<html><body></body></html>';
      const metadata = extractMetadataFromHTML(html, ['author']);
      expect(metadata.author).toBe('Walmart');
    });

    test('debería extraer términos del contenido de texto', () => {
      const html = '<html><body><p>Este producto tiene características especiales para usuarios</p></body></html>';
      const metadata = extractMetadataFromHTML(html, ['terms']);
      expect(metadata.terms).toContain('producto');
      expect(metadata.terms).toContain('caracter');
    });

    test('debería manejar múltiples campos de metadata', () => {
      const html = `
        <html>
          <head>
            <title>Producto Premium</title>
            <meta name="description" content="El mejor producto">
            <meta name="keywords" content="premium, calidad">
          </head>
          <body><p>Contenido del producto</p></body>
        </html>
      `;
      const metadata = extractMetadataFromHTML(html, ['title', 'description', 'keywords']);
      expect(metadata.title).toBe('Producto Premium');
      expect(metadata.description).toBe('El mejor producto');
      expect(metadata.keywords).toBe('premium, calidad');
    });
  });

  // Pruebas para applyBlockFiltersAndPriority
  describe('applyBlockFiltersAndPriority', () => {

    const mockBlocks = [
      { id: '1', type: 'heading', level: 1, data: { text: 'Título 1' } },
      { id: '2', type: 'heading', level: 2, data: { text: 'Título 2' } },
      { id: '3', type: 'paragraph', data: { text: 'Párrafo 1' } },
      { id: '4', type: 'image', data: { src: 'imagen1.jpg' } },
      { id: '5', type: 'image', data: { src: 'imagen2.jpg' } },
      { id: '6', type: 'list', listType: 'ordered' as const, data: { items: ['Item 1'] } },
       { id: '7', type: 'list', listType: 'unordered' as const, data: { items: ['Item 2'] } },
      { id: '8', type: 'specs', data: { specifications: [] } }
    ];

    test('debería retornar todos los bloques si no hay configuración', () => {
      const result = applyBlockFiltersAndPriority(mockBlocks);
      expect(result).toHaveLength(8);
      expect(result).toEqual(mockBlocks);
    });

    test('debería filtrar tipos excluidos', () => {
      const blockConfig = {
        filter: {
          excludedTypes: ['image', 'specs']
        }
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(5);
      expect(result.every(block => !['image', 'specs'].includes(block.type))).toBe(true);
    });

    test('debería filtrar solo tipos permitidos', () => {
      const blockConfig = {
        filter: {
          allowedTypes: ['heading', 'paragraph']
        }
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(3);
      expect(result.every(block => ['heading', 'paragraph'].includes(block.type))).toBe(true);
    });

    test('debería filtrar niveles de encabezados', () => {
      const blockConfig = {
        filter: {
          headingLevels: [1]
        }
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(7); // Todos menos el heading nivel 2
      const headings = result.filter(block => block.type === 'heading');
      expect(headings).toHaveLength(1);
      expect(headings[0].level).toBe(1);
    });

    test('debería filtrar índices de imágenes', () => {
      const blockConfig = {
        filter: {
          imageIndices: [0] // Solo la primera imagen
        }
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(7); // Todos menos una imagen
      const images = result.filter(block => block.type === 'image');
      expect(images).toHaveLength(1);
    });

    test('debería filtrar tipos de listas', () => {
      const blockConfig = {
        filter: {
          listTypes: ['ordered']
        }
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(7); // Todos menos la lista unordered
      const lists = result.filter(block => block.type === 'list');
      expect(lists).toHaveLength(1);
      expect(lists[0].listType).toBe('ordered');
    });

    test('debería aplicar prioridades correctamente', () => {
      const blockConfig = {
        priority: ['image', 'heading', 'paragraph']
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result[0].type).toBe('image');
      expect(result[1].type).toBe('image');
      expect(result[2].type).toBe('heading');
      expect(result[3].type).toBe('heading');
      expect(result[4].type).toBe('paragraph');
    });

    test('debería combinar filtros y prioridades', () => {
      const blockConfig = {
        filter: {
          allowedTypes: ['heading', 'paragraph', 'image']
        },
        priority: ['paragraph', 'heading', 'image']
      };
      const result = applyBlockFiltersAndPriority(mockBlocks, blockConfig);
      expect(result).toHaveLength(5);
      expect(result[0].type).toBe('paragraph');
      expect(result[1].type).toBe('heading');
      expect(result[2].type).toBe('heading');
    });
   });

  // Pruebas para processHTMLToContract
  describe('processHTMLToContract', () => {
    const mockBaseContract = {
      metadata: ['title', 'description'],
      designTokens: {
        colors: { primary: '#000' }
      },
      blocks: {
        filter: {
          allowedTypes: ['heading', 'paragraph']
        },
        priority: ['heading', 'paragraph']
      }
    };

    beforeEach(() => {
      mockSanitizeHTML.mockReturnValue('<h1>Test</h1><p>Content</p>');
      mockHtmlToBlocks.mockReturnValue([
        { id: '1', type: 'heading', level: 1, data: { text: 'Test' } },
        { id: '2', type: 'paragraph', data: { text: 'Content' } }
      ]);
      mockExtractComponentStyles.mockReturnValue({
         button: {
           'btn-1': {
             'background-color': '#blue'
           }
         }
       });
    });

    test('debería procesar HTML y retornar un contrato completo', async () => {
      const result = await processHTMLToContract('SKU123', '<html><h1>Test</h1></html>', mockBaseContract);
      
      expect(result).toHaveProperty('sku', 'SKU123');
      expect(result).toHaveProperty('metadata');
      expect(result).toHaveProperty('theme');
      expect(result).toHaveProperty('componentStyles');
      expect(result).toHaveProperty('content');
      expect(result.content).toHaveProperty('blocks');
      expect(result.metadata).toHaveProperty('lastModified');
      expect(result.metadata).toHaveProperty('version', '1.0.0');
    });

    test('debería extraer metadata usando extractMetadataFromHTML', async () => {
      const htmlContent = '<html><head><title>Producto Test</title></head></html>';
      const result = await processHTMLToContract('SKU123', htmlContent, mockBaseContract);
      
      expect(mockSanitizeHTML).toHaveBeenCalledWith(htmlContent);
      expect(mockHtmlToBlocks).toHaveBeenCalled();
      expect(mockExtractComponentStyles).toHaveBeenCalledWith(htmlContent);
    });

    test('debería aplicar filtros de bloques', async () => {
       const result = await processHTMLToContract('SKU123', '<html></html>', mockBaseContract);
       
       // Verificar que se aplicaron los filtros del contrato base
       expect(result.content?.blocks).toHaveLength(2); // Solo heading y paragraph permitidos
     });

    test('debería manejar errores correctamente', async () => {
      mockSanitizeHTML.mockImplementation(() => {
        throw new Error('Error de sanitización');
      });

      await expect(processHTMLToContract('SKU123', '<html></html>', mockBaseContract))
        .rejects.toThrow('Error de sanitización');
    });

    test('debería incluir componentStyles en el resultado', async () => {
       const mockStyles = {
         button: {
           'btn-1': {
             'color': 'red'
           }
         }
       };
       mockExtractComponentStyles.mockReturnValue(mockStyles);
       
       const result = await processHTMLToContract('SKU123', '<html></html>', mockBaseContract);
       
       expect(result.componentStyles).toEqual(mockStyles);
     });

    test('debería incluir theme del contrato base', async () => {
      const result = await processHTMLToContract('SKU123', '<html></html>', mockBaseContract);
      
      expect(result.theme).toEqual(mockBaseContract.designTokens);
    });
  });

  // Pruebas para contentBlockResolver
  describe('contentBlockResolver', () => {
    test('debería resolver tipo heading correctamente', () => {
      const block = { type: 'heading' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('HeadingBlock');
    });

    test('debería resolver tipo paragraph correctamente', () => {
      const block = { type: 'paragraph' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('ParagraphBlock');
    });

    test('debería resolver tipo markdown correctamente', () => {
      const block = { type: 'markdown' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('MarkdownBlock');
    });

    test('debería resolver tipo image correctamente', () => {
      const block = { type: 'image' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('ImageBlock');
    });

    test('debería resolver tipo gallery correctamente', () => {
      const block = { type: 'gallery' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('GalleryBlock');
    });

    test('debería resolver tipo video correctamente', () => {
      const block = { type: 'video' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('VideoBlock');
    });

    test('debería resolver tipo list correctamente', () => {
      const block = { type: 'list' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('ListBlock');
    });

    test('debería resolver tipo specs correctamente', () => {
      const block = { type: 'specs' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('SpecsBlock');
    });

    test('debería resolver tipo cta correctamente', () => {
      const block = { type: 'cta' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('CTABlock');
    });

    test('debería resolver tipo accordion correctamente', () => {
      const block = { type: 'accordion' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe('AccordionBlock');
    });

    test('debería retornar null para tipos desconocidos', () => {
      const block = { type: 'unknown' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe(null);
    });

    test('debería manejar objetos sin tipo', () => {
      const block = { data: 'some data' };
      const result = contentBlockResolver.__resolveType(block);
      expect(result).toBe(null);
    });
   });

  describe('jsonScalarResolver', () => {
    describe('serialize', () => {
      it('debería retornar el valor tal como está', () => {
        const testValue = { test: 'value' };
        const result = jsonScalarResolver.JSON.serialize(testValue);
        expect(result).toBe(testValue);
      });
    });

    describe('parseValue', () => {
      it('debería retornar el valor tal como está', () => {
        const testValue = { test: 'value' };
        const result = jsonScalarResolver.JSON.parseValue(testValue);
        expect(result).toBe(testValue);
      });
    });

    describe('parseLiteral', () => {
      it('debería parsear StringValue correctamente', () => {
        const ast = { kind: 'StringValue', value: 'test string' };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toBe('test string');
      });

      it('debería parsear BooleanValue correctamente', () => {
        const ast = { kind: 'BooleanValue', value: true };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toBe(true);
      });

      it('debería parsear IntValue correctamente', () => {
        const ast = { kind: 'IntValue', value: 42 };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toBe(42);
      });

      it('debería parsear FloatValue correctamente', () => {
        const ast = { kind: 'FloatValue', value: 3.14 };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toBe(3.14);
      });

      it('debería parsear ObjectValue correctamente', () => {
        const ast = {
          kind: 'ObjectValue',
          fields: [
            { name: { value: 'key1' }, value: 'value1' },
            { name: { value: 'key2' }, value: 'value2' }
          ]
        };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toEqual({ key1: 'value1', key2: 'value2' });
      });

      it('debería parsear ListValue correctamente', () => {
        const ast = {
          kind: 'ListValue',
          values: ['value1', 'value2', 'value3']
        };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toEqual(['value1', 'value2', 'value3']);
      });

      it('debería retornar null para tipos no soportados', () => {
        const ast = { kind: 'UnsupportedType', value: 'test' };
        const result = jsonScalarResolver.JSON.parseLiteral(ast);
        expect(result).toBeNull();
      });
    });
  });

  describe('generateHTMLFromTemplate', () => {
    it('debería generar HTML para SKU válido', () => {
      const sku = 'SKU123';
      const expectedHTML = '<div>Test HTML</div>';
      
      mockSanitizeSKU.mockReturnValue(sku);
      mockValidateSKU.mockReturnValue(true);
      mockGetHTMLBySKU.mockReturnValue(expectedHTML);

      const result = generateHTMLFromTemplate(sku);
      
      expect(mockSanitizeSKU).toHaveBeenCalledWith(sku);
      expect(mockValidateSKU).toHaveBeenCalledWith(sku);
      expect(mockGetHTMLBySKU).toHaveBeenCalledWith(sku.toUpperCase());
      expect(result).toBe(expectedHTML);
    });

    it('debería retornar null para SKU inválido', () => {
      const sku = 'INVALID@SKU';
      
      mockSanitizeSKU.mockReturnValue(sku);
      mockValidateSKU.mockReturnValue(false);

      const result = generateHTMLFromTemplate(sku);
      expect(result).toBeNull();
    });

    it('debería retornar null cuando no se encuentra HTML', () => {
      const sku = 'SKU123';
      
      mockSanitizeSKU.mockReturnValue(sku);
      mockValidateSKU.mockReturnValue(true);
      mockGetHTMLBySKU.mockReturnValue(null);

      const result = generateHTMLFromTemplate(sku);
      expect(result).toBeNull();
    });
  });

  describe('readHTMLFile', () => {
    it('debería retornar HTML para SKU válido', async () => {
      const sku = 'SKU123';
      const expectedHTML = '<div>Test HTML</div>';
      
      mockGetHTMLBySKU.mockReturnValue(expectedHTML);

      const result = await readHTMLFile(sku);
      expect(result).toBe(expectedHTML);
    });

    it('debería retornar null cuando no se encuentra HTML', async () => {
      const sku = 'NONEXISTENT';
      
      mockGetHTMLBySKU.mockReturnValue(null);

      const result = await readHTMLFile(sku);
      expect(result).toBeNull();
    });
  });

  describe('processHTMLToContract', () => {
    it('debería procesar HTML y retornar contrato', async () => {
      const sku = 'SKU123';
      const htmlContent = '<h1>Test</h1><p>Content</p>';
      const baseContract = {
        sku: '',
        metadata: ['title', 'description'],
        theme: {},
        componentsStyles: {},
        designTokens: {},
        filteredBlocks: []
      };

      const mockBlocks = [
         { id: '1', type: 'heading', level: 1, data: { text: 'Test Heading' } },
         { id: '2', type: 'paragraph', data: { text: 'Test paragraph' } }
        ];
      const mockStyles = { inline: {} };

      mockSanitizeHTML.mockReturnValue(htmlContent);
      mockHtmlToBlocks.mockReturnValue(mockBlocks);
      mockExtractComponentStyles.mockReturnValue(mockStyles);

      const result = await processHTMLToContract(sku, htmlContent, baseContract);

      expect(result.sku).toBe(sku);
      expect(result.content?.blocks).toBe(mockBlocks);
      expect(result.componentStyles).toBe(mockStyles);
      expect(result.metadata).toBeDefined();
      expect(result.metadata?.lastModified).toBeDefined();
      expect(result.metadata?.version).toBe('1.0.0');
      expect(mockSanitizeHTML).toHaveBeenCalledWith(htmlContent);
      expect(mockHtmlToBlocks).toHaveBeenCalledWith(htmlContent);
      expect(mockExtractComponentStyles).toHaveBeenCalledWith(htmlContent);
    });
  });

  describe('Block Resolvers', () => {
    describe('contentBlockResolver', () => {
      it('debería resolver tipo heading', () => {
        const obj = { type: 'heading' };
        const result = contentBlockResolver.__resolveType(obj);
        expect(result).toBe('HeadingBlock');
      });

      it('debería resolver tipo paragraph', () => {
        const obj = { type: 'paragraph' };
        const result = contentBlockResolver.__resolveType(obj);
        expect(result).toBe('ParagraphBlock');
      });

      it('debería resolver tipo image', () => {
        const obj = { type: 'image' };
        const result = contentBlockResolver.__resolveType(obj);
        expect(result).toBe('ImageBlock');
      });

      it('debería retornar null para tipo desconocido', () => {
        const obj = { type: 'UNKNOWN' };
        const result = contentBlockResolver.__resolveType(obj);
        expect(result).toBeNull();
      });
    });

    describe('Type Resolvers', () => {
      it('headingBlockResolver debería retornar HEADING', () => {
        expect(headingBlockResolver.type()).toBe('HEADING');
      });

      it('paragraphBlockResolver debería retornar PARAGRAPH', () => {
        expect(paragraphBlockResolver.type()).toBe('PARAGRAPH');
      });

      it('markdownBlockResolver debería retornar MARKDOWN', () => {
        expect(markdownBlockResolver.type()).toBe('MARKDOWN');
      });

      it('imageBlockResolver debería retornar IMAGE', () => {
        expect(imageBlockResolver.type()).toBe('IMAGE');
      });

      it('galleryBlockResolver debería retornar GALLERY', () => {
        expect(galleryBlockResolver.type()).toBe('GALLERY');
      });

      it('videoBlockResolver debería retornar VIDEO', () => {
        expect(videoBlockResolver.type()).toBe('VIDEO');
      });

      it('listBlockResolver debería retornar LIST', () => {
        expect(listBlockResolver.type()).toBe('LIST');
      });

      it('specsBlockResolver debería retornar SPECS', () => {
        expect(specsBlockResolver.type()).toBe('SPECS');
      });

      it('ctaBlockResolver debería retornar CTA', () => {
        expect(ctaBlockResolver.type()).toBe('CTA');
      });

      it('accordionBlockResolver debería retornar ACCORDION', () => {
        expect(accordionBlockResolver.type()).toBe('ACCORDION');
      });
    });
  });

  describe('Token Resolvers', () => {
    describe('fontSizeResolver', () => {
      it('debería resolver xl2 correctamente', () => {
        const parent = { '2xl': '24px' };
        const result = fontSizeResolver.xl2(parent);
        expect(result).toBe('24px');
      });

      it('debería resolver xl3 correctamente', () => {
        const parent = { '3xl': '30px' };
        const result = fontSizeResolver.xl3(parent);
        expect(result).toBe('30px');
      });

      it('debería resolver xl4 correctamente', () => {
        const parent = { '4xl': '36px' };
        const result = fontSizeResolver.xl4(parent);
        expect(result).toBe('36px');
      });
    });

    describe('spacingTokensResolver', () => {
      it('debería resolver xl2 correctamente', () => {
        const parent = { '2xl': '32px' };
        const result = spacingTokensResolver.xl2(parent);
        expect(result).toBe('32px');
      });

      it('debería resolver xl3 correctamente', () => {
        const parent = { '3xl': '48px' };
        const result = spacingTokensResolver.xl3(parent);
        expect(result).toBe('48px');
      });

      it('debería resolver xl4 correctamente', () => {
        const parent = { '4xl': '64px' };
        const result = spacingTokensResolver.xl4(parent);
        expect(result).toBe('64px');
      });
    });

    describe('breakpointTokensResolver', () => {
      it('debería resolver xl2 correctamente', () => {
        const parent = { '2xl': '1536px' };
        const result = breakpointTokensResolver.xl2(parent);
        expect(result).toBe('1536px');
      });
    });
  });
});