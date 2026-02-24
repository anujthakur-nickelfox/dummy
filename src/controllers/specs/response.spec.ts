import {ResponseObject} from '@loopback/rest';

export const GeneralResponse: ResponseObject = {
  description: '',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        title: '',
        properties: {
          message: {type: 'string'},
        },
      },
    },
  },
};

export const CommonResponse: ResponseObject = {
  description: '',
  content: {
    'application/json': {
      schema: {
      },
    },
  },
};
