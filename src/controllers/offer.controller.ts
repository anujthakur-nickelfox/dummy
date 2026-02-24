import {
  Count,
  CountSchema,
  Filter,
  FilterExcludingWhere,
  repository,
  Where,
} from '@loopback/repository';
import {
  post,
  param,
  get,
  getModelSchemaRef,
  patch,
  put,
  del,
  requestBody,
  response,
} from '@loopback/rest';
import {Offer} from '../models';
import {OfferRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';

export class OfferController {
  constructor(
    @repository(OfferRepository)
    public offerRepository : OfferRepository,
  ) {}

  @post('/offers')
  @response(200, {
    description: 'Offer model instance',
    content: {'application/json': {schema: getModelSchemaRef(Offer)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Offer, {
            title: 'NewOffer',
            exclude: ['id'],
          }),
        },
      },
    })
    offer: Omit<Offer, 'id'>,
  ): Promise<Offer> {
    let timestamp = getUnixTimestamp();
    offer.status = 1;
    offer.created = timestamp;
    return this.offerRepository.create(offer);
  }

  @get('/offers')
  @response(200, {
    description: 'Array of Offer model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Offer, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Offer[]> {
    let where: any = {
      status: 1,
    }
    return this.offerRepository.find({where: where});
  }

  @get('/offers/{id}')
  @response(200, {
    description: 'Offer model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Offer, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Offer> {
    return this.offerRepository.findById(id);
  }

  @patch('/offers/{id}')
  @response(204, {
    description: 'Offer PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Offer, {partial: true}),
        },
      },
    })
    offer: Offer,
  ): Promise<void> {
    offer.updated = getUnixTimestamp();
    await this.offerRepository.updateById(id, offer);
  }

  @del('/offers/{id}')
  @response(204, {
    description: 'Offer DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.offerRepository.deleteById(id);
  }

}
