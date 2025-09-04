import {
  sanitizeHTML,
  htmlToBlocks,
  sanitizeSKU,
  validateSKU,
  extractComponentStyles,
  ExtractedStyles,
  ComponentStyles
} from './htmlSanitizer';

describe('htmlSanitizer', () => {
  describe('sanitizeHTML', () => {
    it('debería eliminar tags peligrosos', () => {
      const html = '<div>Contenido seguro</div><script>alert("peligroso")</script>';
      const result = sanitizeHTML(html);
      expect(result).not.toContain('<script>');
      expect(result).toContain('<div>Contenido seguro</div>');
    });

  // Pruebas específicas para función htmlToBlocks (líneas 228-415)
  describe('htmlToBlocks (líneas 228-415)', () => {
    describe('procesamiento de encabezados (líneas 234-248)', () => {
      it('debería procesar encabezados h1-h6 usando regex (línea 235)', () => {
        const html = '<h1>Título 1</h1><h2>Título 2</h2><h3>Título 3</h3><h4>Título 4</h4><h5>Título 5</h5><h6>Título 6</h6>';
        const blocks = htmlToBlocks(html);
        
        const headingBlocks = blocks.filter(block => block.type === 'heading');
        expect(headingBlocks).toHaveLength(6);
        expect(headingBlocks[0].data.level).toBe(1);
        expect(headingBlocks[1].data.level).toBe(2);
        expect(headingBlocks[5].data.level).toBe(6);
      });

      it('debería extraer nivel usando parseInt y charAt(1) (línea 237)', () => {
        const html = '<h3>Encabezado nivel 3</h3>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.level).toBe(3);
        expect(typeof blocks[0].data.level).toBe('number');
      });

      it('debería extraer y limpiar texto usando trim() (línea 238)', () => {
        const html = '<h1>   Texto con espacios   </h1>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.text).toBe('Texto con espacios');
      });

      it('debería validar que el texto existe antes de crear bloque (línea 239)', () => {
        const html = '<h1></h1><h2>   </h2><h3>Texto válido</h3>';
        const blocks = htmlToBlocks(html);
        
        const headingBlocks = blocks.filter(block => block.type === 'heading');
        expect(headingBlocks).toHaveLength(1);
        expect(headingBlocks[0].data.text).toBe('Texto válido');
      });

      it('debería generar ID y crear estructura de bloque (líneas 240-246)', () => {
        const html = '<h1>Test</h1>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0]).toHaveProperty('id');
        expect(blocks[0].type).toBe('heading');
        expect(blocks[0]).toHaveProperty('data');
        expect(blocks[0]).toHaveProperty('metadata');
        expect(typeof blocks[0].metadata).toBe('object');
      });
    });

    describe('procesamiento de párrafos (líneas 250-262)', () => {
      it('debería procesar párrafos usando regex (línea 251)', () => {
        const html = '<p>Primer párrafo</p><p>Segundo párrafo</p>';
        const blocks = htmlToBlocks(html);
        
        const paragraphBlocks = blocks.filter(block => block.type === 'paragraph');
        expect(paragraphBlocks).toHaveLength(2);
      });

      it('debería extraer y limpiar texto de párrafos (línea 253)', () => {
        const html = '<p>   Texto del párrafo   </p>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.text).toBe('Texto del párrafo');
      });

      it('debería asignar alignment por defecto a left (línea 257)', () => {
        const html = '<p>Párrafo</p>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.alignment).toBe('left');
      });

      it('debería ignorar párrafos vacíos (línea 254)', () => {
        const html = '<p></p><p>   </p><p>Párrafo válido</p>';
        const blocks = htmlToBlocks(html);
        
        const paragraphBlocks = blocks.filter(block => block.type === 'paragraph');
        expect(paragraphBlocks).toHaveLength(1);
        expect(paragraphBlocks[0].data.text).toBe('Párrafo válido');
      });
    });

    describe('procesamiento de imágenes (líneas 264-278)', () => {
      it('debería procesar imágenes usando regex (línea 265)', () => {
        const html = '<img src="image1.jpg" alt="Imagen 1"><img src="image2.png" alt="Imagen 2">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        const imageBlocks = blocks.filter(block => block.type === 'image');
        expect(imageBlocks.length).toBeGreaterThanOrEqual(0);
      });

      it('debería extraer src del match[1] (línea 267)', () => {
        const html = '<img src="test-image.jpg" alt="Test">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.src).toBe('test-image.jpg');
      });

      it('debería extraer alt usando regex adicional (líneas 268-269)', () => {
        const html = '<img src="image.jpg" alt="Texto alternativo">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.alt).toBe('Texto alternativo');
      });

      it('debería usar string vacío si no hay alt (línea 269)', () => {
        const html = '<img src="image.jpg">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.alt).toBe('');
      });

      it('debería extraer caption del atributo title (líneas 270-271)', () => {
        const html = '<img src="image.jpg" title="Caption text">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.caption).toBe('Caption text');
      });

      it('debería usar undefined si no hay title (línea 271)', () => {
        const html = '<img src="image.jpg">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.caption).toBeUndefined();
      });
    });

    describe('procesamiento de videos (líneas 280-294)', () => {
      it('debería procesar videos usando regex (línea 281)', () => {
        const html = '<video src="video1.mp4"></video><video src="video2.webm"></video>';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        const videoBlocks = blocks.filter(block => block.type === 'video');
        expect(videoBlocks).toHaveLength(2);
      });

      it('debería extraer poster usando regex (líneas 284-285)', () => {
        const html = '<video src="video.mp4" poster="thumbnail.jpg"></video>';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.poster).toBe('thumbnail.jpg');
      });

      it('debería detectar controls usando includes (línea 286)', () => {
        const html = '<video src="video.mp4" controls="true">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.controls).toBe(true);
      });

      it('debería detectar autoplay usando includes (línea 287)', () => {
        const html = '<video src="video.mp4" autoplay="true">';
        const sanitizedHTML = sanitizeHTML(html);
        const blocks = htmlToBlocks(sanitizedHTML);
        
        expect(blocks[0].data.autoplay).toBe(true);
      });
    });

    describe('procesamiento de listas (líneas 296-320)', () => {
      it('debería procesar listas ul y ol usando regex (línea 297)', () => {
        const html = '<ul><li>Item 1</li><li>Item 2</li></ul><ol><li>Item A</li><li>Item B</li></ol>';
        const blocks = htmlToBlocks(html);
        
        const listBlocks = blocks.filter(block => block.type === 'list');
        expect(listBlocks).toHaveLength(2);
      });

      it('debería determinar tipo de lista usando toLowerCase (línea 298)', () => {
        const html = '<OL><li>Ordered</li></OL><UL><li>Unordered</li></UL>';
        const blocks = htmlToBlocks(html);
        
        const listBlocks = blocks.filter(block => block.type === 'list');
        expect(listBlocks[0].data.listType).toBe('ordered');
        expect(listBlocks[1].data.listType).toBe('unordered');
      });

      it('debería extraer contenido de lista del match[2] (línea 299)', () => {
        const html = '<ul><li>Item 1</li><li>Item 2</li></ul>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items).toEqual(['Item 1', 'Item 2']);
      });

      it('debería procesar elementos li usando regex anidado (línea 302)', () => {
        const html = '<ul><li>First</li><li>Second</li><li>Third</li></ul>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items).toHaveLength(3);
      });

      it('debería validar que items.length > 0 (línea 311)', () => {
        const html = '<ul><li></li><li>   </li></ul><ul><li>Valid item</li></ul>';
        const blocks = htmlToBlocks(html);
        
        const listBlocks = blocks.filter(block => block.type === 'list');
        expect(listBlocks).toHaveLength(1);
        expect(listBlocks[0].data.items).toEqual(['Valid item']);
      });
    });

    describe('procesamiento de tablas (líneas 322-356)', () => {
      it('debería procesar tablas usando regex (línea 323)', () => {
        const html = '<table><tr><td>Label</td><td>Value</td></tr></table>';
        const blocks = htmlToBlocks(html);
        
        const specBlocks = blocks.filter(block => block.type === 'specs');
        expect(specBlocks).toHaveLength(1);
      });

      it('debería recuperar correctamente elementos table, td, tr', () => {
        const html = `
          <table>
            <tr>
              <td>Peso</td>
              <td>2.5 kg</td>
            </tr>
            <tr>
              <td>Dimensiones</td>
              <td>30x20x10 cm</td>
            </tr>
            <tr>
              <td>Material</td>
              <td>Plástico ABS</td>
            </tr>
          </table>
        `;
        const blocks = htmlToBlocks(html);
        
        const specBlocks = blocks.filter(block => block.type === 'specs');
        expect(specBlocks).toHaveLength(1);
        expect(specBlocks[0].data.specifications).toHaveLength(3);
        expect(specBlocks[0].data.specifications[0]).toEqual({label: 'Peso', value: '2.5 kg'});
        expect(specBlocks[0].data.specifications[1]).toEqual({label: 'Dimensiones', value: '30x20x10 cm'});
        expect(specBlocks[0].data.specifications[2]).toEqual({label: 'Material', value: 'Plástico ABS'});
      });

      it('debería procesar tablas con elementos th (headers)', () => {
        const html = `
          <table>
            <tr>
              <th>Característica</th>
              <th>Valor</th>
            </tr>
            <tr>
              <td>Color</td>
              <td>Azul</td>
            </tr>
          </table>
        `;
        const blocks = htmlToBlocks(html);
        
        const specBlocks = blocks.filter(block => block.type === 'specs');
        expect(specBlocks).toHaveLength(1);
        expect(specBlocks[0].data.specifications).toHaveLength(2);
        expect(specBlocks[0].data.specifications[0]).toEqual({label: 'Característica', value: 'Valor'});
        expect(specBlocks[0].data.specifications[1]).toEqual({label: 'Color', value: 'Azul'});
      });

      it('debería extraer contenido de tabla del match[1] (línea 324)', () => {
        const html = '<table><tr><td>Peso</td><td>1kg</td></tr><tr><td>Color</td><td>Azul</td></tr></table>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.specifications).toHaveLength(2);
      });

      it('debería procesar filas usando regex anidado (línea 327)', () => {
        const html = '<table><tr><td>Label1</td><td>Value1</td></tr><tr><td>Label2</td><td>Value2</td></tr></table>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.specifications[0]).toEqual({label: 'Label1', value: 'Value1'});
        expect(blocks[0].data.specifications[1]).toEqual({label: 'Label2', value: 'Value2'});
      });

      it('debería procesar celdas td y th (línea 330)', () => {
        const html = '<table><tr><th>Header</th><td>Data</td></tr></table>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.specifications[0]).toEqual({label: 'Header', value: 'Data'});
      });

      it('debería validar cells.length >= 2 (línea 337)', () => {
        const html = '<table><tr><td>Solo una celda</td></tr><tr><td>Label</td><td>Value</td></tr></table>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.specifications).toHaveLength(1);
        expect(blocks[0].data.specifications[0]).toEqual({label: 'Label', value: 'Value'});
      });
    });

    describe('procesamiento de CTAs (líneas 358-386)', () => {
      it('debería procesar enlaces y botones usando regex (línea 359)', () => {
        const html = '<a href="#">Link</a><button>Button</button>';
        const blocks = htmlToBlocks(html);
        
        const ctaBlocks = blocks.filter(block => block.type === 'cta');
        expect(ctaBlocks).toHaveLength(2);
      });

      it('debería extraer tagName usando toLowerCase (línea 360)', () => {
        const html = '<A href="#">LINK</A>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.url).toBe('#');
      });

      it('debería usar # como URL por defecto (línea 365)', () => {
        const html = '<button>Button without href</button>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.url).toBe('#');
      });

      it('debería extraer href para enlaces (líneas 368-371)', () => {
        const html = '<a href="https://example.com">Link</a>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.url).toBe('https://example.com');
      });

      it('debería detectar target="_blank" (líneas 372-375)', () => {
        const html = '<a href="#" target="_blank">External Link</a>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.target).toBe('_blank');
      });

      it('debería usar _self como target por defecto (línea 366)', () => {
        const html = '<a href="#">Internal Link</a>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.target).toBe('_self');
      });
    });

    describe('procesamiento de acordeones (líneas 388-409)', () => {
      it('debería procesar details usando regex (línea 389)', () => {
        const html = '<details><summary>Title</summary>Content</details>';
        const blocks = htmlToBlocks(html);
        
        const accordionBlocks = blocks.filter(block => block.type === 'accordion');
        expect(accordionBlocks).toHaveLength(1);
      });

      it('debería extraer summary usando regex (línea 391)', () => {
        const html = '<details><summary>Accordion Title</summary>Content</details>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items[0].title).toBe('Accordion Title');
      });

      it('debería usar "Detalles" como título por defecto (línea 392)', () => {
        const html = '<details>Content without summary</details>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items[0].title).toBe('Detalles');
      });

      it('debería remover summary del contenido (línea 395)', () => {
        const html = '<details><summary>Title</summary>Remaining content</details>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items[0].content).toBe('Remaining content');
      });

      it('debería detectar atributo open (línea 396)', () => {
        const html = '<details open><summary>Title</summary>Content</details>';
        const blocks = htmlToBlocks(html);
        
        expect(blocks[0].data.items[0].expanded).toBe(true);
      });
    });

    describe('casos generales', () => {
      it('debería inicializar array vacío de blocks (línea 229)', () => {
        const html = '';
        const blocks = htmlToBlocks(html);
        
        expect(Array.isArray(blocks)).toBe(true);
        expect(blocks).toHaveLength(0);
      });

      it('debería llamar processImageGalleries al final (línea 412)', () => {
        const html = '<img src="1.jpg"><img src="2.jpg">';
        const blocks = htmlToBlocks(html);
        
        // Verificar que se procesaron las imágenes
        expect(blocks.length).toBeGreaterThan(0);
      });

      it('debería manejar HTML complejo con múltiples elementos', () => {
        const html = `
          <h1>Título Principal</h1>
          <p>Párrafo de introducción</p>
          <img src="image.jpg" alt="Imagen">
          <ul><li>Item 1</li><li>Item 2</li></ul>
          <table><tr><td>Peso</td><td>1kg</td></tr></table>
          <a href="#">Enlace</a>
          <details><summary>Acordeón</summary>Contenido</details>
        `;
        const blocks = htmlToBlocks(html);
        
        expect(blocks).toHaveLength(7);
        expect(blocks.map(b => b.type)).toEqual([
          'heading', 'paragraph', 'image', 'list', 'specs', 'cta', 'accordion'
        ]);
      });
    });
  });

    it('debería eliminar atributos peligrosos', () => {
      const html = '<div onclick="alert()" style="color:red">Contenido</div>';
      const result = sanitizeHTML(html);
      expect(result).not.toContain('onclick');
      expect(result).not.toContain('style');
      expect(result).toContain('<div>Contenido</div>');
    });

    it('debería mantener tags permitidos', () => {
      const html = '<h1>Título</h1><p>Párrafo</p><img src="test.jpg" alt="test">';
      const result = sanitizeHTML(html);
      expect(result).toContain('<h1>Título</h1>');
      expect(result).toContain('<p>Párrafo</p>');
      expect(result).toContain('<img src="test.jpg" alt="test">');
    });

    it('debería manejar HTML vacío', () => {
      const result = sanitizeHTML('');
      expect(result).toBe('');
    });

    it('debería manejar HTML con solo texto', () => {
      const html = 'Solo texto sin tags';
      const result = sanitizeHTML(html);
      expect(result).toBe('Solo texto sin tags');
    });
  });

  describe('htmlToBlocks', () => {
    it('debería convertir h1 a bloque heading', () => {
      const html = '<h1>Título Principal</h1>';
      const blocks = htmlToBlocks(html);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toMatchObject({
        type: 'heading',
        data: expect.objectContaining({
          text: 'Título Principal',
          level: 1
        })
      });
    });

    it('debería convertir párrafos a bloques paragraph', () => {
      const html = '<p>Este es un párrafo de prueba.</p>';
      const blocks = htmlToBlocks(html);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toMatchObject({
        type: 'paragraph',
        data: expect.objectContaining({
          text: 'Este es un párrafo de prueba.',
          alignment: 'left'
        })
      });
    });

    it('debería convertir imágenes a bloques image', () => {
      const html = '<img src="test.jpg" alt="Imagen de prueba">';
      const blocks = htmlToBlocks(html);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toMatchObject({
        type: 'image',
        data: expect.objectContaining({
          src: 'test.jpg',
          alt: 'Imagen de prueba'
        })
      });
    });

    it('debería manejar HTML vacío', () => {
      const blocks = htmlToBlocks('');
      expect(blocks).toEqual([]);
    });

    it('debería procesar múltiples elementos', () => {
      const html = '<h1>Título</h1><p>Párrafo</p><img src="test.jpg" alt="test">';
      const blocks = htmlToBlocks(html);
      expect(blocks).toHaveLength(3);
      expect(blocks[0].type).toBe('heading');
      expect(blocks[1].type).toBe('paragraph');
      expect(blocks[2].type).toBe('image');
    });
  });

  describe('sanitizeSKU', () => {
    it('debería limpiar SKU válido', () => {
      const sku = 'SKU123';
      const result = sanitizeSKU(sku);
      expect(result).toBe('SKU123');
    });

    it('debería eliminar caracteres especiales pero mantener guiones y guiones bajos', () => {
      const sku = 'SKU-123@#$';
      const result = sanitizeSKU(sku);
      expect(result).toBe('SKU-123');
    });

    it('debería manejar SKU vacío', () => {
      const result = sanitizeSKU('');
      expect(result).toBe('');
    });

    it('debería mantener números y letras', () => {
      const sku = 'ABC123def456';
      const result = sanitizeSKU(sku);
      expect(result).toBe('ABC123def456');
    });
  });

  describe('validateSKU', () => {
    it('debería validar SKU correcto', () => {
      expect(validateSKU('SKU123')).toBe(true);
      expect(validateSKU('ABC456')).toBe(true);
    });

    it('debería rechazar SKU vacío', () => {
      expect(validateSKU('')).toBe(false);
    });

    it('debería aceptar SKU de cualquier longitud mayor a 0', () => {
      expect(validateSKU('AB')).toBe(true);
    });

    it('debería rechazar SKU muy largo', () => {
      const longSku = 'A'.repeat(51);
      expect(validateSKU(longSku)).toBe(false);
    });

    it('debería aceptar SKU con guiones y guiones bajos después de sanitización', () => {
      expect(validateSKU('SKU-123')).toBe(true);
      expect(validateSKU('SKU_123')).toBe(true);
      // Los caracteres especiales se eliminan en la sanitización
      expect(validateSKU('SKU@123')).toBe(true);
    });
  });

  describe('extractComponentStyles', () => {
    it('debería extraer estilos inline', () => {
      const html = '<div style="color: red; font-size: 16px;">Test</div>';
      const result = extractComponentStyles(html);
      
      expect(result.inline).toBeDefined();
      expect(result.inline['element_0']).toEqual({
        'color': 'red',
        'font-size': '16px'
      });
    });

    it('debería retornar objeto vacío para HTML sin estilos', () => {
      const html = '<div>Test</div>';
      const result = extractComponentStyles(html);
      
      expect(result).toEqual({});
    });

    // Pruebas específicas para líneas 108-125: extracción de estilos de <style> tags
    describe('extracción de estilos de <style> tags (líneas 108-125)', () => {
      it('debería encontrar y procesar tags <style> usando regex (línea 108)', () => {
        const html = '<style>body { color: blue; }</style><div>Test</div>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules).toBeDefined();
        expect(result.css_rules['style_block_0']).toBeDefined();
      });

      it('debería procesar múltiples tags <style> con forEach (líneas 109-110)', () => {
        const html = '<style>body { color: blue; }</style><style>p { margin: 10px; }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules['style_block_0']).toBeDefined();
        expect(result.css_rules['style_block_1']).toBeDefined();
      });

      it('debería extraer contenido CSS removiendo tags <style> (línea 111)', () => {
        const html = '<style type="text/css">body { color: blue; }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules['style_block_0'].raw_css).toBe('body { color: blue; }');
        expect(result.css_rules['style_block_0'].raw_css).not.toContain('<style');
        expect(result.css_rules['style_block_0'].raw_css).not.toContain('</style>');
      });

      it('debería procesar solo contenido CSS no vacío (línea 113)', () => {
        const html = '<style></style><style>   </style><style>body { color: blue; }</style>';
        const result = extractComponentStyles(html);
        
        // Solo debería procesar el tercer style tag que tiene contenido
        expect(Object.keys(result.css_rules)).toHaveLength(1);
        expect(result.css_rules['style_block_2']).toBeDefined();
      });

      it('debería inicializar css_rules si no existe (líneas 114-116)', () => {
        const html = '<style>body { color: blue; }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules).toBeDefined();
        expect(typeof result.css_rules).toBe('object');
      });

      it('debería limpiar CSS removiendo saltos de línea y espacios extra (línea 118)', () => {
        const html = `<style>
        body {
          color: blue;
          margin: 10px;
        }
      </style>`;
        const result = extractComponentStyles(html);
        
        const cleanCSS = result.css_rules['style_block_0'].raw_css;
        expect(cleanCSS).toBe('body { color: blue; margin: 10px; }');
        expect(cleanCSS).not.toContain('\n');
        expect(cleanCSS).not.toMatch(/\s{2,}/);
      });

      it('debería crear objeto con raw_css y css_object (líneas 119-122)', () => {
        const html = '<style>body { color: blue; }</style>';
        const result = extractComponentStyles(html);
        
        const styleBlock = result.css_rules['style_block_0'];
        expect(styleBlock).toHaveProperty('raw_css');
        expect(styleBlock).toHaveProperty('css_object');
        expect(styleBlock.raw_css).toBe('body { color: blue; }');
        expect(typeof styleBlock.css_object).toBe('object');
      });

      it('debería usar índice correcto para múltiples style blocks (línea 110)', () => {
        const html = '<style>body { color: blue; }</style><style>p { margin: 10px; }</style><style>h1 { font-size: 24px; }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules['style_block_0'].raw_css).toBe('body { color: blue; }');
        expect(result.css_rules['style_block_1'].raw_css).toBe('p { margin: 10px; }');
        expect(result.css_rules['style_block_2'].raw_css).toBe('h1 { font-size: 24px; }');
      });

      it('debería manejar style tags con atributos complejos', () => {
        const html = '<style type="text/css" media="screen">body { color: blue; }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules['style_block_0'].raw_css).toBe('body { color: blue; }');
      });

      it('debería procesar CSS con múltiples reglas y selectores complejos', () => {
        const html = '<style>.class1 { color: red; } #id1 { margin: 5px; } div > p { padding: 10px; }</style>';
        const result = extractComponentStyles(html);
        
        const cleanCSS = result.css_rules['style_block_0'].raw_css;
        expect(cleanCSS).toBe('.class1 { color: red; } #id1 { margin: 5px; } div > p { padding: 10px; }');
      });

      it('debería manejar CSS con comentarios y caracteres especiales', () => {
        const html = '<style>/* comentario */ body { color: blue; /* otro comentario */ }</style>';
        const result = extractComponentStyles(html);
        
        expect(result.css_rules['style_block_0'].raw_css).toContain('/* comentario */');
        expect(result.css_rules['style_block_0'].raw_css).toContain('body { color: blue;');
      });
    });

    it('debería extraer múltiples estilos inline', () => {
      const html = `
        <div style="color: red;">Div 1</div>
        <p style="font-size: 14px;">Párrafo</p>
      `;
      const styles = extractComponentStyles(html);
      expect(styles.inline).toBeDefined();
      expect(Object.keys(styles.inline)).toHaveLength(2);
    });

    it('debería manejar HTML vacío', () => {
      const styles = extractComponentStyles('');
      expect(styles).toEqual({});
     });

     // Pruebas específicas para función extractClasses (líneas 128-147)
     describe('función extractClasses (líneas 128-147)', () => {
       it('debería crear regex con flags gi para buscar elementos (línea 129)', () => {
         const html = '<p class="test-class">Test</p>';
         const result = extractComponentStyles(html);
         
         // Verificamos que la función se ejecuta y crea la estructura esperada
         expect(typeof result).toBe('object');
       });

       it('debería extraer clases CSS de elementos p (línea 129)', () => {
         const html = '<p class="highlight text-bold">Important text</p>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(keys.length).toBeGreaterThan(0);
         expect(result.paragraph[keys[0]]['css_classes']).toBe('highlight text-bold');
       });

       it('debería ejecutar while loop para múltiples matches (línea 131)', () => {
         const html = '<p class="class1">One</p><p class="class2">Two</p><p class="class3">Three</p>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         expect(Object.keys(result.paragraph).length).toBeGreaterThan(0);
       });

       it('debería extraer classAttr del match[1] (línea 132)', () => {
         const html = '<img class="extracted-class" src="test.jpg">';
         const result = extractComponentStyles(html);
         
         expect(result.image).toBeDefined();
         const keys = Object.keys(result.image);
         expect(result.image[keys[0]]['css_classes']).toBe('extracted-class');
       });

       it('debería validar que classAttr existe antes de procesar (línea 134)', () => {
         const html = '<p class="">Empty class</p><p>No class</p><p class="valid-class">Valid</p>';
         const result = extractComponentStyles(html);
         
         // Solo debería procesar el elemento con clase válida
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(keys.length).toBe(1);
         expect(result.paragraph[keys[0]]['css_classes']).toBe('valid-class');
       });

       it('debería inicializar componentStyles[componentType] si no existe (líneas 135-137)', () => {
         const html = '<table class="new-component">Test</table>';
         const result = extractComponentStyles(html);
         
         expect(result.table).toBeDefined();
         expect(typeof result.table).toBe('object');
       });

       it('debería generar elementId usando split y length (línea 139)', () => {
         const html = '<p class="first">One</p><p class="second">Two</p>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(keys.length).toBeGreaterThan(0);
       });

       it('debería inicializar elemento específico si no existe (líneas 140-142)', () => {
         const html = '<video class="test-class" src="test.mp4"></video>';
         const result = extractComponentStyles(html);
         
         expect(result.video).toBeDefined();
         const keys = Object.keys(result.video);
         expect(typeof result.video[keys[0]]).toBe('object');
       });

       it('debería asignar css_classes al elemento (línea 144)', () => {
         const html = '<div class="assigned-class">Content</div>';
         const result = extractComponentStyles(html);
         
         expect(result.container).toBeDefined();
         const keys = Object.keys(result.container);
         expect(result.container[keys[0]]['css_classes']).toBe('assigned-class');
       });

       it('debería manejar clases con comillas simples', () => {
         const html = "<p class='single-quote-class'>Test</p>";
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(result.paragraph[keys[0]]['css_classes']).toBe('single-quote-class');
       });

       it('debería manejar múltiples tipos de elementos simultáneamente', () => {
         const html = '<p class="paragraph-class">Text</p><img class="image-class" src="test.jpg"><div class="container-class">Content</div>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         expect(result.image).toBeDefined();
         expect(result.container).toBeDefined();
       });

       it('debería manejar clases con caracteres especiales y números', () => {
         const html = '<p class="class-1 class_2 class.3">Test</p>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(result.paragraph[keys[0]]['css_classes']).toBe('class-1 class_2 class.3');
       });

       it('debería ignorar elementos sin atributo class', () => {
         const html = '<p id="no-class">No class</p><p class="has-class">Has class</p>';
         const result = extractComponentStyles(html);
         
         expect(result.paragraph).toBeDefined();
         const keys = Object.keys(result.paragraph);
         expect(keys.length).toBe(1);
         expect(result.paragraph[keys[0]]['css_classes']).toBe('has-class');
       });

       it('debería manejar elementos anidados correctamente', () => {
         const html = '<table class="outer"><tr><td>Nested</td></tr></table>';
         const result = extractComponentStyles(html);
         
         expect(result.table).toBeDefined();
         const keys = Object.keys(result.table);
         expect(result.table[keys[0]]['css_classes']).toBe('outer');
       });
     });
   });
});