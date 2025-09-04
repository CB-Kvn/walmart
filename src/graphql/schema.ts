import { readFileSync } from 'fs';
import { join } from 'path';
import { gql } from 'graphql-tag';

// Cargar esquema GraphQL desde archivo .graphql
const schemaPath = join(__dirname, 'schema.graphql');
const schemaString = readFileSync(schemaPath, 'utf8');

export const typeDefs = gql(schemaString);