import {Entity, model, property} from '@loopback/repository';

@model({settings: {mongodb: {collection: "feedbacks"}, strictObjectIDCoercion: true}})
export class Feedback extends Entity {
 @property({
    type: 'string',
    id: true,
    generated: true,
    mongodb: { dataType: 'ObjectId' }
  })
  id?: string;

  @property({ type: 'string', required: true })
  orderId: string;

  @property({ type: 'string', required: true })
  chefId: string;

  @property({ type: 'string'})
  chefprofileId: string;

  @property({ type: 'number', required: true })
  overallRating: number; // 1–5 (from emojis)

  @property({ type: 'any' })
  dishRatings?: Array<{
      dishId: string;
      rating: number; // 1–5 stars
  }>;

  @property({ type: 'array', itemType: 'string' })
  issues?: string[]; // Taste, Poor Quality, Packaging, etc.

  @property({ type: 'string' })
  spiceLevel?: 'High' | 'Medium' | 'Low';

  @property({ type: 'string' })
  oilLevel?: 'High' | 'Medium' | 'Low';

  @property({ type: 'string' })
  reviewText?: string;

  @property({ type: 'array', itemType: 'string' })
  photos?: string[]; // S3 file names

  @property({ type: 'number', required: true })
  created: number;

  @property({ type: 'string' })
  userId?:string


  constructor(data?: Partial<Feedback>) {
    super(data);
  }
}

export interface FeedbackRelations {
  // describe navigational properties here
}

export type FeedbackWithRelations = Feedback & FeedbackRelations;
