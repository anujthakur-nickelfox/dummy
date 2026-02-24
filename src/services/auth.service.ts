import {bind, BindingScope, inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import {HttpErrors} from '@loopback/rest';
import {securityId, UserProfile} from '@loopback/security';
import {PasswordHasherBindings} from '../keys';
import {User} from '../models';
import {EmployeeRepository, UserRepository} from '../repositories';
import {BcryptHasher} from '../services';

/**
 * Auth service
 */
@bind({scope: BindingScope.TRANSIENT})
export class AuthService {
  constructor(
    @repository(UserRepository)
    public userRepository: UserRepository,
    @repository(EmployeeRepository)
    public employeeRepository: EmployeeRepository,
    @inject(PasswordHasherBindings.PASSWORD_HASHER)
    public passwordHasher: BcryptHasher,
  ) { }
  // Convert user to profile
  convertToUserProfile(
    user: any
  ): UserProfile {
    const userProfile = {
      [securityId]: `${user.id}`,
      name: user.name,
      id: user.id,
      roleId: user.roleId,
      uuid: user.uuid,
      type: user.type,
      isAdmin: user.isAdmin
    };
    return userProfile;
  }

  //function to find user by id
  async findUserById(id: any): Promise<any> {
    const userNotfound = 'invalid User';
    const foundUser = await this.userRepository.findOne({
      where: {id: id},
    }); 
    const foundEmployee = await this.employeeRepository.findOne({
      where: {id: id}
    })
    if (!foundUser && !foundEmployee) {
      throw new HttpErrors.Unauthorized(userNotfound);
    }
    return foundUser ?? foundEmployee;
  }
}
