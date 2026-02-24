import {SchemaObject} from '@loopback/rest';
export const CommonSchema: SchemaObject = {
  type: 'object',
  properties: {
  },
};

export const CommonRequestBody = {
  description: 'Common request body',
  content: {
    'application/json': {schema: CommonSchema},
  },
};

const AttributeSchema: SchemaObject = {
  type: 'object',
  properties: {
  },
}
export const SaveBulkAttributeSchema: SchemaObject = {
  type: 'array',
  items: AttributeSchema,
};

export const SaveBulkAttributeRequestBody = {
  description: 'Save bulk request body',
  require: true,
  content: {
    'application/json': {schema: SaveBulkAttributeSchema},
  },
};
