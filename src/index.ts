import express, { Application } from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { json } from 'body-parser';
import { readFileSync } from 'fs';
import { join } from 'path';
import { gql } from 'graphql-tag';
import { resolvers } from './graphql/resolvers';


// Cargar esquema GraphQL desde archivo .graphql
const schemaPath = join(__dirname, 'graphql', 'schema.graphql');
const schemaString = readFileSync(schemaPath, 'utf8');
const typeDefs = gql(schemaString);

// Configuración del servidor
const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || 'localhost';

// Función principal para inicializar el servidor
async function startServer() {
  try {
    console.log('🚀 Iniciando servidor GraphQL...');
    
    // Crear aplicación Express
    const app: Application = express();
    
    // Middleware básico
    app.use(json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true }));
    
    // Middleware CORS básico
    app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
      
      if (req.method === 'OPTIONS') {
        res.sendStatus(200);
      } else {
        next();
      }
    });
    

    
    // Crear servidor Apollo
    const server = new ApolloServer({
      typeDefs,
      resolvers,
      introspection: true, // Habilitar introspección para desarrollo
      formatError: (error) => {
        // Formatear errores para logging
        console.error('GraphQL Error:', error);
        return {
          message: error.message,
          code: error.extensions?.code,
          path: error.path
        };
      }
    });
    
    // Inicializar Apollo Server
    await server.start();
    
    // Aplicar middleware de Apollo a Express
    app.use('/graphql', expressMiddleware(server, {
      context: async ({ req }) => ({
        req,
        timestamp: new Date().toISOString()
      })
    }));
    
    // Ruta de salud básica
    app.get('/health', (req, res) => {
      res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Walmart GraphQL HTML Processor',
        version: '1.0.0'
      });
    });
    
    // Ruta de información
    app.get('/', (req, res) => {
      res.json({
        message: 'Walmart GraphQL HTML Processor API',
        version: '1.0.0',
        endpoints: {
          graphql: `http://${HOST}:${PORT}/graphql`,
          playground: `http://${HOST}:${PORT}/graphql`
        },
        documentation: {
          description: 'API GraphQL para procesar HTML local y convertirlo a contrato JSON neutro',
          queries: {
            getFullContract: 'Obtener contrato completo como JSON'
          },
          exampleQuery: `
            query GetProduct($sku: String!) {
              getProduct(sku: $sku) {
                product {
                  sku
                  metadata {
                    title
                    description
                    lastModified
                    version
                  }
                  content {
                    blocks {
                      id
                      type
                      ... on HeadingBlock {
                        level
                        text
                      }
                      ... on ParagraphBlock {
                        text
                      }
                      ... on ImageBlock {
                        src
                        alt
                        caption
                      }
                    }
                  }
                }
                errors
              }
            }
          `
        }
      });
    });
    
    // Middleware de manejo de errores
    app.use((error: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('Server Error:', error);
      res.status(500).json({
        error: 'Error interno del servidor',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Algo salió mal'
      });
    });
    
    // Iniciar servidor
    const serverInstance = app.listen(PORT, HOST, () => {
      console.log(`🎯 Servidor ejecutándose en http://${HOST}:${PORT}`);
      console.log(`🔍 GraphQL Playground disponible en http://${HOST}:${PORT}/graphql`);
      console.log('\n📋 Queries disponibles:');
      console.log('   • getFullContract(sku: String!): Obtener contrato completo como JSON');
      console.log('\n📁 Directorio HTML: html-files/');
      console.log('\n🚀 ¡Servidor listo para recibir consultas!');
    });
    
    // Manejo de cierre graceful
    process.on('SIGTERM', () => {
      console.log('\n🛑 Recibida señal SIGTERM, cerrando servidor...');
      serverInstance.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
      });
    });
    
    process.on('SIGINT', () => {
      console.log('\n🛑 Recibida señal SIGINT, cerrando servidor...');
      serverInstance.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

// Inicializar servidor
if (require.main === module) {
  startServer();
}

export { startServer };