// ...existing code...


// Función externa para obtener el HTML según el productId
export function getProductHtmlScript(productId: string): string | null {
  const scripts: { [key: string]: string } = {
    '7509546676258': `
<div class="iframe-container">
  <iframe 
    class="iframe" 
    scrolling="no" 
    src="https://www.colgatepalmolive.com.gt/csfeed/7509546676258" 
    title="Información del producto Colgate" 
    width="100%">
  </iframe>
</div>
<style>
  .iframe { width: 100%; height: 600px; overflow: hidden; border: 0 none; }
  .iframe-container { width: 100%; height: 100%; }
  @media screen and (max-width: 768px) { .iframe { height: 500px; } }
  @media screen and (max-width: 426px) { .iframe { height: 400px; } }
  @media only screen and (max-width: 320px) { .iframe-container { height: 100%; } .iframe { width: 105%; margin-left: -9px; height: 350px; } }
</style>
`,
    '1234567890123': `
<div style="background:#f9f9f9;padding:20px;border-radius:8px;">
  <h2>Producto Genérico</h2>
  <p>Este es un producto de ejemplo con ID <b>1234567890123</b>.</p>
  <img src="https://via.placeholder.com/300x150?text=Producto+Genérico" alt="Producto Genérico" style="display:block;margin:auto;"/>
</div>
`,
    '0000000000000': `
<div style="padding:30px;text-align:center;">
  <h2 style="color:#c00;">Producto en Promoción</h2>
  <p>¡Aprovecha la oferta especial para el producto <b>0000000000000</b>!</p>
  <button style="background:#28a745;color:#fff;padding:10px 20px;border:none;border-radius:5px;cursor:pointer;">Comprar ahora</button>
</div>
`,
    '9999999999999': `
<div style="border:2px solid #007bff;padding:20px;border-radius:10px;">
  <h3>Ficha técnica</h3>
  <ul style="text-align:left;max-width:400px;margin:auto;">
    <li><b>ID:</b> 9999999999999</li>
    <li><b>Marca:</b> Ejemplo</li>
    <li><b>Categoría:</b> Electrónica</li>
    <li><b>Garantía:</b> 2 años</li>
  </ul>
</div>
`
  };
  return scripts[productId] || null;
}

// Resolver modificado para aceptar productId y simular búsqueda usando función externa
export const getContent = async (
  _: unknown,
  args: { productId: string },
  context:any
): Promise<any> => {
  try {
    console.log(`Procesando solicitud de contrato para productId: ${args.productId}`);
    const html = getProductHtmlScript(args.productId);
    if (html) {
      return { html };
    } else {
      throw new Error(`No se encontró información para el productId: ${args.productId}`);
    }
  } catch (error) {
    console.error(`Error procesando contrato para productId ${args.productId}:`, error);
    throw new Error(`Error al procesar contrato para productId ${args.productId}: ${error instanceof Error ? error.message : 'Error desconocido'}`)
  }
};

// Objeto de resolvers para Apollo Server (debe ir al final del archivo)
export const resolvers = {
  Query: {
    getContent
  }
};
