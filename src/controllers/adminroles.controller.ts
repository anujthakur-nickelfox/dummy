import {repository} from '@loopback/repository';
import {post, get, put, del, param, requestBody, response, HttpErrors} from '@loopback/rest';
import {AdminRole} from '../models';
import { AdminrolesRepository } from '../repositories';
import { getUnixTimestamp } from '../utils';

export class AdminRoleController {
  constructor(
    @repository(AdminrolesRepository)
    public adminRoleRepo: AdminrolesRepository,
  ) {}

  @post('/adminroles')
  @response(200, {description: 'Create a new admin role'})
  async create(@requestBody() data: any): Promise<AdminRole> {
    data.created = getUnixTimestamp();
    data.updated = getUnixTimestamp();
    delete data.id;
    return this.adminRoleRepo.create(data);
  }

  @get('/adminroles')
  @response(200, {description: 'Get all admin roles'})
  async find(): Promise<AdminRole[]> {
    return this.adminRoleRepo.find();
  }

  @get('/adminroles/{id}')
  @response(200, {description: 'Get admin role by ID'})
  async findById(@param.path.string('id') id: string): Promise<AdminRole> {
    const role = await this.adminRoleRepo.findById(id);
    if (!role) throw new HttpErrors.NotFound('Admin role not found');
    return role;
  }

  @put('/adminroles/{id}')
  @response(204, {description: 'Update admin role'})
  async updateById(@param.path.string('id') id: string, @requestBody() data: Partial<AdminRole>): Promise<void> {
    data.updated = Date.now();
    await this.adminRoleRepo.updateById(id, data);
  }

  @del('/adminroles/{id}')
  @response(204, {description: 'Delete admin role'})
  async deleteById(@param.path.string('id') id: string): Promise<void> {
    await this.adminRoleRepo.deleteById(id);
  }
}
