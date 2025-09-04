const { createContract } = require('./dist/types/contractTemplates');
const { processHTMLToContract } = require('./dist/utils/resolverUtils');
const fs = require('fs');
const path = require('path');

// Datos de prueba simulando lo que llega a la línea 237
const mockBlocks = [
  { id: 'h1', type: 'heading', level: 1, text: 'Producto Test' },
  { id: 'p1', type: 'paragraph', text: 'Descripción del producto' },
  { id: 'img1', type: 'image', src: '/images/producto.jpg', alt: 'Imagen del producto' },
  { id: 'specs1', type: 'specs', data: { marca: 'Test', modelo: 'ABC123' } },
  { id: 'cta1', type: 'cta', text: 'Comprar Ahora', href: '#comprar' }
];

const mockStyles = {
  css_rules: {
    style_block_0: {
      raw_css: 'body { margin: 0; padding: 20px; font-family: Arial; }',
      css_object: {
        body: {
          margin: '0',
          padding: '20px',
          'font-family': 'Arial'
        }
      }
    }
  }
};

// Tipos de contratos disponibles
const contractTypes = ['basic', 'complete', 'minimal', 'ecommerce'];

// SKUs de ejemplo
const testSKUs = ['SKU123', 'SKU101', 'SKU789', 'SKU888'];

console.log('='.repeat(80));
console.log('VALORES GENERADOS EN resolverUtils.ts LÍNEA 237');
console.log('createContract(contractType, sku, filteredBlocks, componentStyles)');
console.log('='.repeat(80));

contractTypes.forEach((contractType, index) => {
  const sku = testSKUs[index] || 'SKU999';
  
  console.log(`\n\n🔹 TIPO: ${contractType.toUpperCase()} | SKU: ${sku}`);
  console.log('-'.repeat(50));
  
  try {
    const contract = createContract(contractType, sku, mockBlocks, mockStyles);
    
    // Mostrar estructura resumida del contrato
    console.log('📋 ESTRUCTURA DEL CONTRATO:');
    console.log(`   • SKU: ${contract.sku}`);
    console.log(`   • Título: ${contract.metadata.title}`);
    console.log(`   • Descripción: ${contract.metadata.description}`);
    console.log(`   • Versión: ${contract.metadata.version}`);
    console.log(`   • Bloques de contenido: ${contract.content.blocks.length}`);
    
    // Mostrar colores del tema
    console.log('\n🎨 TEMA - COLORES PRINCIPALES:');
    console.log(`   • Primario: ${contract.theme.designTokens.colors.primary}`);
    console.log(`   • Secundario: ${contract.theme.designTokens.colors.secondary}`);
    console.log(`   • Acento: ${contract.theme.designTokens.colors.accent}`);
    
    // Mostrar propiedades personalizadas si existen
    if (Object.keys(contract.theme.customProperties).length > 0) {
      console.log('\n✨ PROPIEDADES PERSONALIZADAS:');
      Object.entries(contract.theme.customProperties).forEach(([key, value]) => {
        console.log(`   • ${key}: ${value}`);
      });
    }
    
    // Mostrar tipos de bloques incluidos
    const blockTypes = [...new Set(contract.content.blocks.map(block => block.type))];
    console.log(`\n📦 TIPOS DE BLOQUES INCLUIDOS: ${blockTypes.join(', ')}`);
    
  } catch (error) {
    console.error(`❌ Error generando contrato ${contractType}:`, error.message);
  }
});

console.log('\n\n' + '='.repeat(80));
console.log('EJEMPLO DE CONTRATO COMPLETO (JSON):');
console.log('='.repeat(80));

// Mostrar un ejemplo completo en JSON
const exampleContract = createContract('complete', 'SKU101', mockBlocks, mockStyles);
console.log(JSON.stringify(exampleContract, null, 2));

console.log('\n\n' + '='.repeat(80));
console.log('RESUMEN DE DIFERENCIAS ENTRE TIPOS:');
console.log('='.repeat(80));
console.log('• BASIC: Diseño simple, colores básicos, funcionalidad mínima');
console.log('• COMPLETE: Diseño premium, colores Walmart, propiedades CSS personalizadas');
console.log('• MINIMAL: Diseño ultra-simple, solo texto, sin decoraciones');
console.log('• ECOMMERCE: Diseño comercial, colores llamativos, enfoque en ventas');