import { getProductHtmlScript, getContent } from './resolvers';

describe('getProductHtmlScript', () => {
  it('debe devolver el HTML correcto para 7509546676258', () => {
    const html = getProductHtmlScript('7509546676258');
    expect(html).toContain('iframe');
    expect(html).toContain('colgatepalmolive.com.gt');
  });

  it('debe devolver el HTML correcto para 1234567890123', () => {
    const html = getProductHtmlScript('1234567890123');
    expect(html).toContain('Producto Genérico');
    expect(html).toContain('1234567890123');
  });

  it('debe devolver el HTML correcto para 0000000000000', () => {
    const html = getProductHtmlScript('0000000000000');
    expect(html).toContain('Producto en Promoción');
    expect(html).toContain('0000000000000');
  });

  it('debe devolver el HTML correcto para 9999999999999', () => {
    const html = getProductHtmlScript('9999999999999');
    expect(html).toContain('Ficha técnica');
    expect(html).toContain('9999999999999');
  });

  it('debe devolver null para un productId desconocido', () => {
    const html = getProductHtmlScript('noexiste');
    expect(html).toBeNull();
  });
});

describe('getContent', () => {
  it('debe devolver el HTML correcto para un productId válido', async () => {
    const result = await getContent({}, { productId: '7509546676258' }, {});
    expect(result.html).toContain('iframe');
    expect(result.html).toContain('colgatepalmolive.com.gt');
  });

  it('debe devolver el HTML correcto para otro productId válido', async () => {
    const result = await getContent({}, { productId: '1234567890123' }, {});
    expect(result.html).toContain('Producto Genérico');
  });

  it('debe lanzar error para un productId inválido', async () => {
    await expect(getContent({}, { productId: 'noexiste' }, {})).rejects.toThrow('No se encontró información para el productId: noexiste');
  });
});
