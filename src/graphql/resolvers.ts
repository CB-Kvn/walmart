import { validateSKU } from '../utils/htmlSanitizer';
import {
  readHTMLFile,
  processHTMLToContract,
  jsonScalarResolver,
  fontSizeResolver,
  spacingTokensResolver,
  breakpointTokensResolver
} from '../utils/resolverUtils';

// Importar plantillas de contratos
import { jsonContract1, jsonContract2, jsonContract3, jsonContract4 } from '../contratos/contratos-json';

// Función para seleccionar el contrato base según el SKU
const getBaseContractBySKU = (sku: string) => {
  // Mapeo de SKUs a contratos específicos
  const skuContractMap: { [key: string]: any } = {
    'SKU123': jsonContract1,  // Contrato básico
    'SKU101': jsonContract2,  // Contrato estándar
    'SKU789': jsonContract3,  // Contrato minimalista (solo heading y paragraph)
    'SKU888': jsonContract4,  // Contrato completo
    'SKU456': jsonContract1,  // Contrato básico
    'SKU999': jsonContract2   // Contrato estándar
  };

  // Retornar el contrato específico o jsonContract1 como fallback
  return skuContractMap[sku];
};

// Resolver para obtener contrato completo como JSON
export const getFullContract = async (
  _: unknown,
  args: { sku: string }
): Promise<any> => {
  try {
    console.log(`Procesando solicitud de contrato completo para SKU: ${args.sku}`);

    if (!validateSKU(args.sku)) {
      throw new Error(`SKU inválido: ${args.sku}`);
    }

    const htmlContent = await readHTMLFile(args.sku);

    if (!htmlContent) {
      throw new Error(`No se encontró archivo HTML para el SKU: ${args.sku}`);
    }

    // Seleccionar plantilla base del contrato según el SKU
    const baseContract = getBaseContractBySKU(args.sku);
    console.log(`Usando contrato base para SKU ${args.sku}:`, baseContract === jsonContract1 ? 'jsonContract1' : baseContract === jsonContract2 ? 'jsonContract2' : baseContract === jsonContract3 ? 'jsonContract3' : 'jsonContract4');

    // Procesar HTML para obtener datos específicos
    const processedContract = await processHTMLToContract(args.sku, htmlContent, baseContract);

    return processedContract;

  } catch (error) {
    console.error(`Error procesando contrato completo para SKU ${args.sku}:`, error);
    throw new Error(`Error al procesar contrato para SKU ${args.sku}: ${error instanceof Error ? error.message : 'Error desconocido'}`)
  }
};

// Objeto de resolvers simplificado
export const resolvers = {
  ...jsonScalarResolver,
  FontSize: fontSizeResolver,
  SpacingTokens: spacingTokensResolver,
  BreakpointTokens: breakpointTokensResolver,
  Query: {
    getFullContract
  }
};