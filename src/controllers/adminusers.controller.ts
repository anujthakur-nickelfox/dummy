import {
  repository,
} from '@loopback/repository';
import {
  param,
  get,
  post,
  patch,
  del,
  requestBody,
  HttpErrors,
} from '@loopback/rest';
import {AdminUser} from '../models';
import {  compare, genSalt, hash } from 'bcryptjs';
import { AdminusersRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class AdminUserController {
  constructor(
    @repository(AdminusersRepository)
    public adminUserRepository: AdminusersRepository,
  ) {}

  //  Create User
  @post('/admin-users')
  async create(@requestBody() userData: any): Promise<AdminUser> {
    const existing = await this.adminUserRepository.findOne({where: {email: userData.email, deleted: false}});
    if (existing) throw new HttpErrors.BadRequest('Email already exists');

    delete userData.id
    const hashed = await hash(userData.password, await genSalt(10));
    return this.adminUserRepository.create({
      ...userData,
      password: hashed,
      created: getUnixTimestamp(),
      updated: getUnixTimestamp(),
    });
  }

  //  List Users (exclude deleted)
  @get('/admin-users')
  async find(): Promise<AdminUser[]> {
    return this.adminUserRepository.find({
      where: {deleted: false},
      order: ['created DESC'],
    });
  }

  //  Update User (PATCH)
  @patch('/admin-users/{id}')
  async updateById(
    @param.path.string('id') id: string,
    @requestBody() data: Partial<AdminUser>,
  ): Promise<{message: string}> {
    const user = await this.adminUserRepository.findById(id);
    if (!user || user.deleted) throw new HttpErrors.NotFound('User not found');

    let password = "";
    if (data.password) {
      let salt =  await genSalt(10);
      password = await hash(data.password,salt);
    }

    await this.adminUserRepository.updateById(id, {
      ...data,
      password:password,
      updated: getUnixTimestamp(),
    });

    return {message: 'User updated successfully'};
  }

  //  Soft Delete User
  @del('/admin-users/{id}')
  async softDelete(@param.path.string('id') id: string): Promise<{message: string}> {
    const user = await this.adminUserRepository.findById(id);
    if (!user || user.deleted) throw new HttpErrors.NotFound('User not found');

    await this.adminUserRepository.updateById(id, {
      deleted: true,
      status: 0,
      updated: getUnixTimestamp(),
    });

    return {message: 'User soft deleted successfully'};
  }
}
