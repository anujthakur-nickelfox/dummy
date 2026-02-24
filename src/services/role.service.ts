import { bind, /* inject, */ BindingScope, inject } from '@loopback/core';
import { repository } from '@loopback/repository';
import { RoleRepository } from '../repositories';


@bind({ scope: BindingScope.TRANSIENT })
export class RoleService {

  constructor(
    @repository(RoleRepository)
    public roleRepository: RoleRepository,

  ) { }

  getRoleByType(type: number): Promise<any> {
    return this.roleRepository.findOne({
      where: {
        type: type
      }
    });
  }

}
