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
import { Usersprofile } from '../models';
import { CuisineRepository, MealtypeRepository, UserRepository, UsersprofileRepository } from '../repositories';
import { getDocumentDirectory, getTempDirectory, getUnixTimestamp, moveNewDir } from '../utils';
import { inject, service } from '@loopback/core';
import { FileUploadService, PasswordHasher } from '../services';
import { authenticate } from '@loopback/authentication';
import { PasswordHasherBindings } from '../keys';

export class UsersprofileController {
  constructor(
    @repository(UsersprofileRepository)
    public usersprofileRepository: UsersprofileRepository,
    @repository(UserRepository)
    public userRepository: UserRepository,
    @repository(CuisineRepository)
    public cuisineRepository: CuisineRepository,
    @service(FileUploadService)
    public fileUploadService:FileUploadService,
    @inject(PasswordHasherBindings.PASSWORD_HASHER)
    public passwordHasher: PasswordHasher,
  ) { }

  @post('/usersprofiles')
  @response(200, {
    description: 'Usersprofile model instance',
    content: { 'application/json': { schema: getModelSchemaRef(Usersprofile) } },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Usersprofile, {
            title: 'NewUsersprofile',
            exclude: ['id'],
          }),
        },
      },
    })
    usersprofile: Omit<Usersprofile, 'id'>,
  ): Promise<Usersprofile> {
    let timestamp = getUnixTimestamp();
    usersprofile.status = 1;
    usersprofile.created = timestamp;
    if(usersprofile.password) {
      await this.userRepository.updateById(usersprofile.userId, {
        password: await this.passwordHasher.hashPassword(usersprofile.password)
      });
    }
    delete usersprofile.password;
    return this.usersprofileRepository.create(usersprofile);
  }

  @get('/usersprofiles')
  @response(200, {
    description: 'Array of Usersprofile model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Usersprofile, { includeRelations: true }),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<Usersprofile[]> {
    let where: any = {
      userId: filter.userId,
    }
    return this.usersprofileRepository.find({ where: where });
  }

  @get('/usersprofiles/{id}')
  @response(200, {
    description: 'Usersprofile model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Usersprofile, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<any> {
    let resp = await this.usersprofileRepository.findById(id);
    if(resp.documents) {
      let keys = Object.keys(resp.documents)
      for(let i = 0; i < keys.length; i++) {
        const presignedUrl = await this.fileUploadService.getSignedUrl(resp.documents[keys[i]]);
        resp.documents[keys[i]+"Url"] = presignedUrl
      }
    }
    let cuisines = await this.cuisineRepository.find({
      where:{
        id:{inq: resp.expertise}
      }
    });
    
    return {...resp, expertiseNames:cuisines};
  }

  @patch('/usersprofiles/{id}')
  @response(204, {
    description: 'Usersprofile PATCH success',
  })
  @authenticate('jwt')
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Usersprofile, { partial: true }),
        },
      },
    })
    usersprofile: Usersprofile,
  ): Promise<void> {
    usersprofile.updated = getUnixTimestamp();
    if(usersprofile.password) {
      await this.userRepository.updateById(usersprofile.userId, {
        password: await this.passwordHasher.hashPassword(usersprofile.password)
      });
    }
    delete usersprofile.password;
    await this.usersprofileRepository.updateById(id, usersprofile);
  }
}
