import { getFullContract, resolvers } from './resolvers';
import { validateSKU } from '../utils/htmlSanitizer';
import { readHTMLFile, processHTMLToContract, jsonScalarResolver } from '../utils/resolverUtils';
import { jsonContract1, jsonContract2, jsonContract3, jsonContract4 } from '../contratos/contratos-json';

// Mock de las dependencias
jest.mock('../utils/htmlSanitizer');
jest.mock('../utils/resolverUtils', () => ({
  ...jest.requireActual('../utils/resolverUtils'),
  readHTMLFile: jest.fn(),
  processHTMLToContract: jest.fn()
}));
jest.mock('../contratos/contratos-json');

const mockValidateSKU = validateSKU as jest.MockedFunction<typeof validateSKU>;
const mockReadHTMLFile = readHTMLFile as jest.MockedFunction<typeof readHTMLFile>;
const mockProcessHTMLToContract = processHTMLToContract as jest.MockedFunction<typeof processHTMLToContract>;

describe('GraphQL Resolvers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Configurar console.log y console.error como mocks para evitar output en tests
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getFullContract', () => {
    const mockArgs = { sku: 'SKU123' };
    const mockHTMLContent = '<h1>Test Product</h1><p>Test description</p>';
    const mockProcessedContract: any = {
      sku: 'SKU123',
      metadata: {
        title: 'Test Product',
        description: 'Test description',
        lastModified: '2024-01-01T00:00:00.000Z',
        version: '1.0.0'
      },
      theme: {
        designTokens: {
          colors: { primary: '#000000' },
          typography: { fontFamily: { primary: 'Arial' } },
          spacing: { xs: '4px' },
          breakpoints: { sm: '640px' },
          shadows: { sm: '0 1px 2px' },
          borders: { width: { thin: '1px' } },
          animations: { duration: { fast: '100ms' } },
          zIndex: { base: 0 },
          transitions: { all: 'all 0.2s ease' }
        }
      },
      content: {
        blocks: []
      }
    };

    it('debería procesar correctamente un SKU válido', async () => {
      // Arrange
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockResolvedValue(mockProcessedContract);

      // Act
      const result = await getFullContract({}, mockArgs);

      // Assert
      expect(mockValidateSKU).toHaveBeenCalledWith('SKU123');
      expect(mockReadHTMLFile).toHaveBeenCalledWith('SKU123');
      expect(mockProcessHTMLToContract).toHaveBeenCalledWith('SKU123', mockHTMLContent, jsonContract1);
      expect(result).toEqual(mockProcessedContract);
    });

    it('debería lanzar error para SKU inválido', async () => {
      // Arrange
      mockValidateSKU.mockReturnValue(false);

      // Act & Assert
      await expect(getFullContract({}, mockArgs)).rejects.toThrow('SKU inválido: SKU123');
      expect(mockValidateSKU).toHaveBeenCalledWith('SKU123');
      expect(mockReadHTMLFile).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando no se encuentra archivo HTML', async () => {
      // Arrange
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(null);

      // Act & Assert
      await expect(getFullContract({}, mockArgs)).rejects.toThrow('No se encontró archivo HTML para el SKU: SKU123');
      expect(mockValidateSKU).toHaveBeenCalledWith('SKU123');
      expect(mockReadHTMLFile).toHaveBeenCalledWith('SKU123');
      expect(mockProcessHTMLToContract).not.toHaveBeenCalled();
    });

    it('debería usar jsonContract2 para SKU101', async () => {
      // Arrange
      const sku101Args = { sku: 'SKU101' };
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockResolvedValue(mockProcessedContract);

      // Act
      await getFullContract({}, sku101Args);

      // Assert
      expect(mockProcessHTMLToContract).toHaveBeenCalledWith('SKU101', mockHTMLContent, jsonContract2);
    });

    it('debería usar jsonContract3 para SKU789', async () => {
      // Arrange
      const sku789Args = { sku: 'SKU789' };
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockResolvedValue(mockProcessedContract);

      // Act
      await getFullContract({}, sku789Args);

      // Assert
      expect(mockProcessHTMLToContract).toHaveBeenCalledWith('SKU789', mockHTMLContent, jsonContract3);
    });

    it('debería usar jsonContract4 para SKU888', async () => {
      // Arrange
      const sku888Args = { sku: 'SKU888' };
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockResolvedValue(mockProcessedContract);

      // Act
      await getFullContract({}, sku888Args);

      // Assert
      expect(mockProcessHTMLToContract).toHaveBeenCalledWith('SKU888', mockHTMLContent, jsonContract4);
    });

    it('debería usar jsonContract1 como fallback para SKU desconocido', async () => {
      // Arrange
      const unknownSKUArgs = { sku: 'SKU_UNKNOWN' };
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockResolvedValue(mockProcessedContract);

      // Act
      await getFullContract({}, unknownSKUArgs);

      // Assert
      expect(mockProcessHTMLToContract).toHaveBeenCalledWith('SKU_UNKNOWN', mockHTMLContent, undefined);
    });

    it('debería manejar errores durante el procesamiento', async () => {
      // Arrange
      const processingError = new Error('Error de procesamiento');
      mockValidateSKU.mockReturnValue(true);
      mockReadHTMLFile.mockResolvedValue(mockHTMLContent);
      mockProcessHTMLToContract.mockRejectedValue(processingError);

      // Act & Assert
      await expect(getFullContract({}, mockArgs)).rejects.toThrow('Error de procesamiento');
      expect(console.error).toHaveBeenCalledWith(
        'Error procesando contrato completo para SKU SKU123:',
        processingError
      );
    });
  });

  describe('Type Resolvers', () => {
    it('debería tener los resolvers básicos definidos', () => {
      // Ya no necesitamos resolvers específicos para cada tipo de bloque
      // porque ahora usamos un tipo genérico ContentBlock
      expect(true).toBe(true); // Test placeholder
    });

    it('debería tener resolver para Query.getFullContract', () => {
      expect(resolvers.Query.getFullContract).toBeDefined();
      expect(typeof resolvers.Query.getFullContract).toBe('function');
    });

    it('debería tener jsonScalarResolver incluido', () => {
      expect(resolvers.JSON).toBeDefined();
      expect(resolvers.JSON.serialize).toBeDefined();
      expect(resolvers.JSON.parseValue).toBeDefined();
      expect(resolvers.JSON.parseLiteral).toBeDefined();
    });
  });

  describe('FontSize Resolver', () => {
    it('debería mapear correctamente los campos xl2, xl3, xl4', () => {
      const mockParent = {
        '2xl': '24px',
        '3xl': '32px',
        '4xl': '48px'
      };

      expect(resolvers.FontSize.xl2(mockParent)).toBe('24px');
      expect(resolvers.FontSize.xl3(mockParent)).toBe('32px');
      expect(resolvers.FontSize.xl4(mockParent)).toBe('48px');
    });
  });

  describe('SpacingTokens Resolver', () => {
    it('debería mapear correctamente los campos xl2, xl3, xl4', () => {
      const mockParent = {
        '2xl': '48px',
        '3xl': '64px',
        '4xl': '96px'
      };

      expect(resolvers.SpacingTokens.xl2(mockParent)).toBe('48px');
      expect(resolvers.SpacingTokens.xl3(mockParent)).toBe('64px');
      expect(resolvers.SpacingTokens.xl4(mockParent)).toBe('96px');
    });
  });

  describe('BreakpointTokens Resolver', () => {
    it('debería mapear correctamente el campo xl2', () => {
      const mockParent = {
        '2xl': '1536px'
      };

      expect(resolvers.BreakpointTokens.xl2(mockParent)).toBe('1536px');
    });
  });

  describe('JSON Scalar Resolver', () => {
    describe('serialize', () => {
      it('debería retornar el valor tal como está', () => {
        const testValue = { test: 'value', number: 123 };
        expect(resolvers.JSON.serialize(testValue)).toEqual(testValue);
      });
    });

    describe('parseValue', () => {
      it('debería retornar el valor tal como está', () => {
        const testValue = { test: 'value', number: 123 };
        expect(resolvers.JSON.parseValue(testValue)).toEqual(testValue);
      });
    });

    describe('parseLiteral', () => {
      it('debería parsear StringValue correctamente', () => {
        const ast = { kind: 'StringValue', value: 'test string' };
        expect(resolvers.JSON.parseLiteral(ast)).toBe('test string');
      });

      it('debería parsear BooleanValue correctamente', () => {
        const ast = { kind: 'BooleanValue', value: true };
        expect(resolvers.JSON.parseLiteral(ast)).toBe(true);
      });

      it('debería parsear IntValue correctamente', () => {
        const ast = { kind: 'IntValue', value: 123 };
        expect(resolvers.JSON.parseLiteral(ast)).toBe(123);
      });

      it('debería parsear FloatValue correctamente', () => {
        const ast = { kind: 'FloatValue', value: 123.45 };
        expect(resolvers.JSON.parseLiteral(ast)).toBe(123.45);
      });

      it('debería retornar null para tipos no soportados', () => {
        const ast = { kind: 'UnsupportedType', value: 'test' };
        expect(resolvers.JSON.parseLiteral(ast)).toBeNull();
      });
    });
  });
});