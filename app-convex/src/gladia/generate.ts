// Run this script to generate TypeScript types from the Gladia OpenAPI specification.
// npm run generateGladiaTypes

import fs from 'node:fs';
import path from 'node:path';
import openapiTS, {
  astToString,
  QUESTION_TOKEN,
  NULL,
} from 'openapi-typescript';
import ts from 'typescript';

const DATE = ts.factory.createTypeReferenceNode(
  ts.factory.createIdentifier('Date'),
);
const FILE = ts.factory.createTypeReferenceNode(
  ts.factory.createIdentifier('File'),
);

const source = 'https://api.gladia.io/openapi.json';
console.log(
  `Generating TypeScript types from Gladia OpenAPI specification at ${source}`,
);

const ast = await openapiTS(source, {
  transformProperty(property, schemaObject) {
    if (schemaObject.default !== undefined) {
      // If a default value is specified, make the property optional
      return ts.factory.updatePropertySignature(
        property,
        property.modifiers,
        property.name,
        QUESTION_TOKEN,
        property.type,
      );
    }
  },
  transform(schemaObject) {
    if (schemaObject.format === 'date-time') {
      return schemaObject.nullable
        ? ts.factory.createUnionTypeNode([DATE, NULL])
        : DATE;
    } else if (schemaObject.format === 'binary') {
      // If the schema represents a binary file, use the File type
      return schemaObject.nullable
        ? ts.factory.createUnionTypeNode([FILE, NULL])
        : FILE;
    }
  },
});

const outputPath = path.join(import.meta.dirname, 'schema.d.ts');
console.log(`Writing generated types to ${outputPath}`);
await fs.promises.writeFile(outputPath, astToString(ast));
