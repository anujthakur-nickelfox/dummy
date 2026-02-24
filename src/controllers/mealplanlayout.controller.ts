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
import {Mealplanlayout} from '../models';
import {MealplanlayoutRepository, UserRepository, UsersprofileRepository} from '../repositories';
import { getUnixTimestamp } from '../utils';
import { inject, service } from '@loopback/core';
import { FileUploadService } from '../services';
import { authenticate } from '@loopback/authentication';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class MealplanlayoutController {
  constructor(
    @repository(MealplanlayoutRepository)
    public mealplanlayoutRepository : MealplanlayoutRepository,
    @service(FileUploadService)
    public fileUploadService:FileUploadService,
    @repository(UserRepository)
    public userRepository:UserRepository,
    @repository(UsersprofileRepository)
    public userProfileRepository:UsersprofileRepository
  ) {}


  @post('/mealplanlayouts')
  @response(200, {
    description: 'Mealplanlayout model instance',
    content: {'application/json': {schema: getModelSchemaRef(Mealplanlayout)}},
  })
  @authenticate('jwt')
  async create(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Mealplanlayout, {
            title: 'NewMealplanlayout',
            exclude: ['id'],
          }),
        },
      },
    })
    mealplanlayout: Omit<Mealplanlayout, 'id'>,
  ): Promise<Mealplanlayout> {
    mealplanlayout.status = 1;
    mealplanlayout.created = getUnixTimestamp();
    if(mealplanlayout.isChef){
      const userprofile = await this.userProfileRepository.findOne({
        where:{
          userId:currentUser.id
        }
      });
      mealplanlayout.chefId = userprofile?.id
    }
    return this.mealplanlayoutRepository.create(mealplanlayout);
  }


  @get('/mealplanlayouts')
  @response(200, {
    description: 'Array of Mealplanlayout model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Mealplanlayout, {includeRelations: true}),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
    @param.query.string('searchStr') searchStr?: string,

  ): Promise<Mealplanlayout[]> {
    if(filter.chefId) {
      let chef = await this.userProfileRepository.findOne({
       where:{
         userId:filter.chefId
       }
      });
      if(chef){
          filter.chefId = chef.id;
      }
    }
    let where: any = {
      status: 1,
      chefId: filter.chefId ?? undefined,
      date: filter.date ?? undefined,
      mealtypeId: filter.mealtypeId ? filter.mealtypeId : undefined,
      type:filter.vegChoice == "all"  || filter.vegChoice == "pure" ? "Veg":undefined
    }

    if (searchStr) {
      where.name = { regexp: new RegExp(searchStr, "i") }; // case-insensitive search
    }
    let results = await this.mealplanlayoutRepository.find(
       {where: where}
    );
    let chefs = await this.userProfileRepository.find({
      where:{
        id:{ inq: results.map((item) => item.chefId)}
      }
    });
    for(let r of results) {
      r.userprofile = chefs.find((item) => item.id == r.chefId);
    }

    if(filter.vegChoice == "pure") {
      results = results.filter((item) => item.userprofile.kitchenType == "Pure Veg");
    }
    for(let r of results) {
      let finallayout = await this.addPresignedUrls(r);
    }
    return results;
  }

  @get('/mealplanlayouts/{id}')
  @response(200, {
    description: 'Mealplanlayout model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Mealplanlayout, {includeRelations: true}),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Mealplanlayout> {
    
    let mealplanlayout = await this.mealplanlayoutRepository.findById(id);
    let finallayout = await this.addPresignedUrls(mealplanlayout);
    return mealplanlayout;
  }

  @patch('/mealplanlayouts/{id}')
  @response(204, {
    description: 'Mealplanlayout PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Mealplanlayout, {partial: true}),
        },
      },
    })
    mealplanlayout: Mealplanlayout,
  ): Promise<void> {
    mealplanlayout.updated = getUnixTimestamp();
    await this.mealplanlayoutRepository.updateById(id, mealplanlayout);
  }

  @del('/mealplanlayouts/{id}')
  @response(204, {
    description: 'Mealplanlayout DELETE success',
  })
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.mealplanlayoutRepository.deleteById(id);
  }
  async addPresignedUrls(data: any):Promise<any> {
    if (Array.isArray(data)) {
      // If the current item is an array, process each element
      for (let item of data) {
        await this.addPresignedUrls(item);
      }
    } else if (typeof data === 'object' && data !== null) {
      // If it's an object, process each key
      const keys = Object.keys(data);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
  
        if (key === 'image') {
          // If the key is 'image', add the presigned URL
          const presignedUrl = await this.fileUploadService.getSignedUrl(data[key]);
          data[key + 'Url'] = presignedUrl;
        } else {
          // Recursively handle nested objects or arrays
          await this.addPresignedUrls(data[key]);
        }
      }
    }
  }
    
}
