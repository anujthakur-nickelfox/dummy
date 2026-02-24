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
  HttpErrors,
} from '@loopback/rest';
import { Feedback } from '../models';
import { CategoryRepository, FeedbackRepository, MealplanlayoutRepository, OrderRepository, UsersprofileRepository } from '../repositories';
import { CommonResponse } from './specs/response.spec';
import { CommonRequestBody } from './specs/request.spec';
import { getBannerDirectory, getFeedbackDirectory, getTempDirectory, getUnixTimestamp, moveNewDir } from '../utils';
import _ from 'lodash';
import { authenticate } from '@loopback/authentication';
import { inject } from '@loopback/core';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class FeedbackController {
  constructor(
    @repository(FeedbackRepository)
    public feedbackRepository: FeedbackRepository,
    @repository(OrderRepository)
    private orderRepo: OrderRepository,
    @repository(FeedbackRepository)
    private fbRepo: FeedbackRepository,
    @repository(UsersprofileRepository)
    private profileRepo: UsersprofileRepository,
    @repository(MealplanlayoutRepository)
    private mealplanlayoutRepository: MealplanlayoutRepository,
    @repository(CategoryRepository)
    private categoryRepository: CategoryRepository,
  ) { }


  @get('/feedbacks')
  @response(200, {
    description: 'Array of Feedback model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Feedback, { includeRelations: true }),
        },
      },
    },
  })
  async find(
    @param.filter(Feedback) filter?: any,
  ): Promise<Feedback[]> {
    let where: any = {}
    if (filter.userId != undefined) {
      where.userId = filter.userId
    }
    if (filter.status != undefined) {
      where.status = filter.status
    }
    return this.feedbackRepository.find(where);
  }



  @patch('/feedbacks/{id}')
  @response(204, {
    description: 'Feedback PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Feedback, { partial: true }),
        },
      },
    })
    feedback: Feedback,
  ): Promise<void> {
    await this.feedbackRepository.updateById(id, feedback);
  }

  @patch('/feedbacks/{id}/change-status')
  @response(204, CommonResponse)
  async changeStatus(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<Object> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['status']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.feedbackRepository.updateById(id, prepareData);
    let response = {
      message: "Record updated successfully."
    };
    return Promise.resolve(response);
  }

  @post('/orders/{id}/feedback')
  @authenticate('jwt')
  @response(200, {
    description: 'Feedback successfully submitted',
    content: { 'application/json': { schema: getModelSchemaRef(Feedback) } },
  })
  async submitFeedback(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
    @param.path.string('id') orderId: string,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Feedback, { exclude: ['id', 'created'] }),
        },
      },
    })
    body: Omit<Feedback, 'id' | 'created'>,
  ) {
    // Validate order
    const order = await this.orderRepo.findById(orderId);
    if (!order) throw new HttpErrors.NotFound('Order not found');

    if (order.userId !== currentUser.id)
      throw new HttpErrors.Unauthorized('Cannot submit feedback for this order');

    // Create feedback entry
    const created = await this.fbRepo.create({
      ...body,
      orderId,
      userId: currentUser.id,
      created: getUnixTimestamp(),
    });

    // Update Chef Rating
    await this.updateChefRating(body.chefprofileId, body.overallRating);

    // Update Dish Ratings (loop through dishRatings[] if present)
    if (body.dishRatings?.length) {
      for (const d of body.dishRatings) {
        await this.updateDishRatingById(body.chefId, d.dishId, d.rating);
      }
    }

    return created;
  }

  async updateDishRatingById(chefId: string, dishId: string, rating: number) {
    let dish: any = await this.mealplanlayoutRepository.findOne({
      where: { id: dishId }
    });
    let isOneStore = false;

    if (!dish) {
      dish = await this.categoryRepository.findOne({
        where: { id: dishId }
      });
      if (!dish) {
        return;
      }
      else {
        isOneStore = true;
      }
    }; // dish might not exist in plan, avoid crash

    const oldRating = dish.rating ?? 0;
    const oldCount = dish.ratingCount ?? 0;

    const newCount = oldCount + 1;
    const newRating = ((oldRating * oldCount) + rating) / newCount;


    if (isOneStore) {
      await this.categoryRepository.updateById(dish.id!, {
        rating: Number(newRating.toFixed(1)),
        ratingCount: newCount,
        updated: getUnixTimestamp(),
      });
    }
    else{
      await this.mealplanlayoutRepository.updateById(dish.id!, {
        rating: Number(newRating.toFixed(1)),
        ratingCount: newCount,
        updated: getUnixTimestamp(),
      });
    }
  }

  async updateChefRating(chefId: string, rating: number) {
    const chef = await this.profileRepo.findById(chefId);

    const oldRating = chef.chefRating ?? 0;
    const oldCount = chef.ratingCount ?? 0;

    const newCount = oldCount + 1;
    const newRating = ((oldRating * oldCount) + rating) / newCount;

    await this.profileRepo.updateById(chefId, {
      chefRating: Number(newRating.toFixed(1)),
      ratingCount: newCount,
      updated: getUnixTimestamp(),
    });
  }


}
