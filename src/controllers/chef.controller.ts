// Uncomment these imports to begin using these cool features!

import { repository } from "@loopback/repository";
import { del, get, HttpErrors, param, post, requestBody, response } from "@loopback/rest";
import { ChefdiscountRepository, ChefscheduleRepository, FeedbackRepository, OrderRepository, UserRepository, UsersprofileRepository } from "../repositories";
import { authenticate } from "@loopback/authentication";
import { inject } from "@loopback/core";
import { SecurityBindings, UserProfile } from "@loopback/security";
import { Chefschedule, Feedback } from "../models";

// import {inject} from '@loopback/core';


export class ChefController {
  constructor(
    @repository(UserRepository)
    public userRepository: UserRepository,
    @repository(UsersprofileRepository)
    public userProfileRepository: UsersprofileRepository,
    @repository(ChefdiscountRepository)
    public chefDiscountRepo: ChefdiscountRepository,
    @repository(FeedbackRepository)
    public feedbackRepository: FeedbackRepository,
    @repository(OrderRepository)
    public orderRepository: OrderRepository,
    @repository(ChefscheduleRepository)
    public chefScheduleRepo: ChefscheduleRepository,
  ) { }

  @get('/chefs/{chefId}/schedule/{date}')
  @authenticate('jwt')
  async getSchedule(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('chefId') chefId: string,
    @param.path.string('date') date: string,
    @param.query.object('filter') filter?: any,

  ) {
    const record:any = await this.chefScheduleRepo.findOne({
      where: { chefId, date, mealTypeId: filter?.mealTypeId ?? undefined }
    });
    if(record){
      const profile = await this.userProfileRepository.findOne({
        where:{
          userId:chefId
        }
      })
      const orders = await this.orderRepository.count({
           mealTypeId:filter?.mealTypeId,
          chefId:profile?.id, orderDate: date
      })
      record.orders = orders.count;
    }
    return record;
  }

  @post('/chefs/{chefId}/schedule/{date}')
  @authenticate('jwt')
  async setSchedule(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('chefId') chefId: string,
    @param.path.string('date') date: string,
    @requestBody()
    body: {
      limit: number;
      mealTypeId: string;
      isDefaultLimit?: boolean;
    }
  ) {
    const startDate = new Date(date);

    /* =====================================================
       CASE 1: DEFAULT LIMIT (bulk apply)
       ===================================================== */
    if (body.isDefaultLimit) {
      const dates: string[] = [];
      const month = startDate.getMonth();
      const year = startDate.getFullYear();

      // Generate eligible dates (max 30 days, current month only)
      for (let i = 0; i < 30; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);

        if (d.getMonth() !== month || d.getFullYear() !== year) break;

        dates.push(d.toISOString().split('T')[0]);
      }

      // Fetch existing schedules in one query
      const existingSchedules = await this.chefScheduleRepo.find({
        where: {
          chefId,
          mealTypeId: body.mealTypeId,
          date: { inq: dates }
        }
      });

      const existingMap = new Map(
        existingSchedules.map(s => [s.date, s])
      );

      const toCreate: Partial<Chefschedule>[] = [];
      const toUpdateIds: string[] = [];

      for (const d of dates) {
        const existing: any = existingMap.get(d);

        // Skip custom overrides
        if (existing && existing.isDefaultLimit === false) continue;

        if (existing) {
          toUpdateIds.push(existing.id);
        } else {
          toCreate.push({
            chefId,
            date: d,
            mealTypeId: body.mealTypeId,
            limit: body.limit,
            isDefaultLimit: true,
            orders: 0
          });
        }
      }

      // Bulk update default limits
      if (toUpdateIds.length) {
        await this.chefScheduleRepo.updateAll(
          {
            limit: body.limit,
            isDefaultLimit: true
          },
          { id: { inq: toUpdateIds } }
        );
      }

      // Bulk create default limits
      if (toCreate.length) {
        await this.chefScheduleRepo.createAll(toCreate);
      }

      return {
        message:
          'Default limit applied successfully. This limit applies to all remaining days of the current month starting from the selected date. Dates with existing custom limits are not affected.'
      };
    }

    /* =====================================================
       CASE 2: CUSTOM LIMIT (single-date override)
       ===================================================== */
    const existing = await this.chefScheduleRepo.findOne({
      where: {
        chefId,
        mealTypeId: body.mealTypeId,
        date
      }
    });

    if (existing) {
      await this.chefScheduleRepo.updateById(existing.id, {
        limit: body.limit,
        mealTypeId: body.mealTypeId,
        isDefaultLimit: false
      });

      return {
        message:
          'Custom limit updated successfully. This limit applies only to the selected date.'
      };
    }

    await this.chefScheduleRepo.create({
      chefId,
      date,
      limit: body.limit,
      mealTypeId: body.mealTypeId,
      isDefaultLimit: false,
      orders: 0
    });

    return {
      message:
        'Custom limit set successfully. This limit applies only to the selected date.'
    };
  }


  @get('/chefs/{chefId}/discounts')
  @authenticate('jwt')
  async getDiscounts(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('chefId') chefId: string,
  ) {
    return this.chefDiscountRepo.find({
      where: { chefId },
      order: ['mealCount ASC']
    });
  }

  @post('/chefs/{chefId}/discounts')
  @authenticate('jwt')
  async saveDiscount(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('chefId') chefId: string,
    @requestBody() body: { mealCount: number; discountPercent: number;mealTypeId:string }
  ) {
    const existing = await this.chefDiscountRepo.findOne({
      where: { chefId, mealCount: body.mealCount,mealTypeId:body.mealTypeId }
    });

    if (existing) {
      // UPDATE
      await this.chefDiscountRepo.updateById(existing.id, {
        discountPercent: body.discountPercent
      });

      return {
        updated: true,
        id: existing.id,
        mealCount: body.mealCount,
        discountPercent: body.discountPercent
      };
    }

    // CREATE
    const created = await this.chefDiscountRepo.create({
      chefId,
      mealTypeId: body.mealTypeId,
      mealCount: body.mealCount,
      discountPercent: body.discountPercent
    });

    return {
      created: true,
      ...created
    };
  }

  @del('/chefs/{chefId}/discounts/{discountId}')
  @authenticate('jwt')
  async deleteDiscount(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @param.path.string('chefId') chefId: string,
    @param.path.string('discountId') discountId: string,
  ) {
    // Ensure it belongs to the chef
    const record = await this.chefDiscountRepo.findOne({
      where: { id: discountId, chefId }
    });

    if (!record) {
      throw new HttpErrors.NotFound('Discount not found');
    }

    await this.chefDiscountRepo.deleteById(discountId);

    return { success: true };
  }

  @get('/chefs/{chefId}/feedbacks')
  @response(200, {
    description: 'Date-wise feedback for a chef',
  })
  async getChefFeedbacks(
    @param.path.string('chefId') chefId: string,
    @param.query.number('from') from?: number,
    @param.query.number('to') to?: number,
  ): Promise<Feedback[]> {

    if (!chefId) {
      throw new HttpErrors.BadRequest('chefId is required');
    }

    const where: any = { chefId };

    if (from && to) {
      where.created = { between: [from, to] };
    } else if (from) {
      where.created = { gte: from };
    } else if (to) {
      where.created = { lte: to };
    }

    return this.feedbackRepository.find({
      where,
      order: ['created DESC'],
    });
  }

  /* =========================================================
     GET CHEF ANALYTICS + PERFORMANCE
     ========================================================= */
  @get('/chefs/{chefId}/analytics')
  @response(200, {
    description: 'Chef analytics and performance metrics',
  })
  async getChefAnalytics(
    @param.path.string('chefId') chefId: string,
    @param.query.number('from') from?: number,
    @param.query.number('to') to?: number,
  ): Promise<any> {

    if (!chefId) {
      throw new HttpErrors.BadRequest('chefId is required');
    }

    /* ---------- DATE FILTER ---------- */
    const dateFilter: any = {};
    if (from && to) dateFilter.created = { between: [from, to] };
    else if (from) dateFilter.created = { gte: from };
    else if (to) dateFilter.created = { lte: to };

    /* ---------- FETCH FEEDBACKS ---------- */
    const feedbacks = await this.feedbackRepository.find({
      where: { chefId, ...dateFilter },
    });

    const totalFeedbacks = feedbacks.length || 1;

    /* ---------- SPICE LEVEL DISTRIBUTION ---------- */
    const spice = { low: 0, medium: 0, high: 0 };

    feedbacks.forEach((f: any) => {
      if (f.spiceLevel === 'Low') spice.low++;
      else if (f.spiceLevel === 'Medium') spice.medium++;
      else if (f.spiceLevel === 'High') spice.high++;
    });

    /* ---------- ISSUE TAGS ---------- */
    const issueTags = [
      'Taste',
      'Poor Quality',
      'Packaging',
      'Overcooked / Undercooked',
    ];

    const issues: any = {};
    issueTags.forEach(i => (issues[i] = 0));

    feedbacks.forEach((f: any) => {
      (f.issues || []).forEach((tag: string | number) => {
        if (issues[tag] !== undefined) {
          issues[tag]++;
        }
      });
    });

    /* ---------- AVERAGE RATING ---------- */
    const avgRating =
      feedbacks.reduce((sum: any, f: { overallRating: any; }) => sum + (f.overallRating || 0), 0) /
      totalFeedbacks;

    /* ---------- FETCH ORDERS ---------- */
    const orders = await this.orderRepository.find({
      where: { chefId, ...dateFilter },
    });

    const totalOrders = orders.length || 1;
    const refundedOrders = orders.filter((o: any) => (o.refundedAmount || 0) > 0).length;

    const refundRate = Math.round((refundedOrders / totalOrders) * 100);

    const totalIssueCount = Object.values(issues)
      .reduce((a: number, b: any) => a + b, 0);

    const issueRate = Math.round((totalIssueCount / totalFeedbacks) * 100);

    /* ---------- RATING TREND (DATE-WISE) ---------- */
    const ratingTrendMap: any = {};

    feedbacks.forEach((f: { created: number; overallRating: any; }) => {
      const day = new Date(f.created * 1000)
        .toISOString()
        .split('T')[0];

      ratingTrendMap[day] = ratingTrendMap[day] || { sum: 0, count: 0 };
      ratingTrendMap[day].sum += f.overallRating;
      ratingTrendMap[day].count++;
    });

    const ratingTrend = Object.keys(ratingTrendMap)
      .sort()
      .map(date => ({
        date,
        avgRating: Number(
          (ratingTrendMap[date].sum / ratingTrendMap[date].count).toFixed(2),
        ),
      }));

    /* ---------- PERFORMANCE SCORE ---------- */
    // let score = Math.round(
    //   avgRating * 20
    //   - refundRate * 0.3
    //   - issueRate * 0.2,
    // );

    // const tasteIssueRate =
    //   (issues['Taste'] / totalFeedbacks) * 100;

    // if (tasteIssueRate > 40) score -= 20;
    // else if (tasteIssueRate > 20) score -= 10;

    // score = Math.max(0, Math.min(100, score));
    let score = Math.round(
      avgRating * 20
      - refundRate * 0.3
      - issueRate * 0.2
    );

    // Taste penalty only if enough data
    if (totalFeedbacks >= 5) {
      const tasteIssueRate = (issues['Taste'] / totalFeedbacks) * 100;
      if (tasteIssueRate > 40) score -= 15;
      else if (tasteIssueRate > 20) score -= 8;
    }

    // Stabilize early data
    if (totalFeedbacks < 3) {
      score = Math.max(score, 60);
    }

    score = Math.max(0, Math.min(100, score));
    /* ---------- FINAL RESPONSE ---------- */
    return {
      performance: {
        score,
        avgRating: Number(avgRating.toFixed(2)),
        totalOrders,
        refundRate,
        issueRate,
      },
      analytics: {
        spice,
        issues,
        ratingTrend,
      },
    };
  }

}
