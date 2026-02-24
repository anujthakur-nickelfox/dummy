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
import { Category } from '../models';
import { CategoryRepository, UsersprofileRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';
import { service } from '@loopback/core';
import { FileUploadService } from '../services';

export class CategoryController {
  constructor(
    @repository(CategoryRepository)
    public categoryRepository: CategoryRepository,
    @repository(UsersprofileRepository)
    public usersprofileRepository: UsersprofileRepository,
    @service(FileUploadService)
    public fileUploadService:FileUploadService
  ) { }

  @post('/categories')
  @response(200, {
    description: 'Category model instance',
    content: {'application/json': {schema: getModelSchemaRef(Category)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Category, {
            title: 'NewUsersprofile',
            exclude: ['id'],
          }),
        },
      },
    })
    categories: Omit<Category, 'id'>,
  ): Promise<Category> {
    let timestamp = getUnixTimestamp();
    categories.status = 1;
    categories.created = timestamp;
    return this.categoryRepository.create(categories);
  }

@get('/categories')
@response(200, {
  description: 'Array of Category model instances',
  content: {
    'application/json': {
      schema: {
        type: 'array',
        items: getModelSchemaRef(Category, {includeRelations: true}),
      },
    },
  },
})
async find(
  @param.query.object('filter') filter?: any,
  @param.query.string('searchStr') searchStr?: string,
): Promise<Category[]> {

  let where: any = {
    status: 1,
    chefId: filter?.chefId ?? undefined,
  };

  // Search
  if (searchStr) {
    where.name = {regexp: new RegExp(searchStr, 'i')};
  }

  // Fetch categories
  let categories = await this.categoryRepository.find({where});

  // Fetch chef profiles
  let chefs = await this.usersprofileRepository.find({
    where: {
      id: {inq: categories.map(c => c.chefId)},
    },
  });

  // Attach profile
  for (let c of categories) {
    c.userprofile = chefs.find(ch => ch.id === c.chefId);
  }

  // Filter by vegChoice
  if (filter?.vegChoice === 'pure') {
    categories = categories.filter(
      c => c.userprofile?.kitchenType === 'Pure Veg',
    );
  }

  // Add Signed URLs — Category + Items
  for (let c of categories) {
    // Category Image
    c.imageUrl = c.image
      ? await this.fileUploadService.getSignedUrl(c.image)
      : null;

    // Items (NEW)
    if (Array.isArray(c.items)) {
      for (let item of c.items) {
        item.imageUrl = item.image
          ? await this.fileUploadService.getSignedUrl(item.image)
          : null;
      }
    }
  }

  return categories;
}



  @get('/categories/{id}')
  @response(200, {
    description: 'Category model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Category, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Category> {
    return this.categoryRepository.findById(id);
  }

  @patch('/categories/{id}')
  @response(204, {
    description: 'Category PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Category, {partial: true}),
        },
      },
    })
    categories: Category,
  ): Promise<void> {
    categories.updated = getUnixTimestamp();
    await this.categoryRepository.updateById(id, categories);
  }

  @del('/categories/{id}')
  @response(204, {
    description: 'Category DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.categoryRepository.deleteById(id);
  }

}
