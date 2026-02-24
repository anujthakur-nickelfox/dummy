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
import {Salary} from '../models';
import {SalaryRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';

export class SalaryController {
  constructor(
    @repository(SalaryRepository)
    public salaryRepository : SalaryRepository,
  ) {}

  @post('/salaries')
  @response(200, {
    description: 'Salary model instance',
    content: {'application/json': {schema: getModelSchemaRef(Salary)}},
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Salary, {
            title: 'NewSalary',
            exclude: ['id'],
          }),
        },
      },
    })
    salary: Omit<Salary, 'id'>,
  ): Promise<Salary> {
    let timestamp = getUnixTimestamp();
    salary.status = 1;
    salary.created = timestamp;
    return this.salaryRepository.create(salary);
  }

  @get('/salaries')
  @response(200, {
    description: 'Array of Salary model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Salary, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Salary[]> {
    let where: any = {};
    if (filter.userId != undefined) {
      where.userId = filter.userId
    }
    if (filter.month != undefined) {
      where.month = filter.month
    }
    return this.salaryRepository.find({where: where});
  }

  @patch('/salaries')
  @response(200, {
    description: 'Salary PATCH success count',
    content: {'application/json': {schema: CountSchema}},
  })
  async updateAll(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Salary, {partial: true}),
        },
      },
    })
    salary: Salary,
    @param.where(Salary) where?: Where<Salary>,
  ): Promise<Count> {
    return this.salaryRepository.updateAll(salary, where);
  }

  @get('/salaries/{id}')
  @response(200, {
    description: 'Salary model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Salary, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
    @param.filter(Salary, {exclude: 'where'}) filter?: FilterExcludingWhere<Salary>
  ): Promise<Salary> {
    return this.salaryRepository.findById(id, filter);
  }

  @patch('/salaries/{id}')
  @response(204, {
    description: 'Salary PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Salary, {partial: true}),
        },
      },
    })
    salary: Salary,
  ): Promise<void> {
    await this.salaryRepository.updateById(id, salary);
  }


  @del('/salaries/{id}')
  @response(204, {
    description: 'Salary DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.salaryRepository.deleteById(id);
  }
}
