import { TokenService, authenticate } from '@loopback/authentication';
import { inject, service } from '@loopback/core';
import { IsolationLevel, repository } from '@loopback/repository';
import {
  HttpErrors,
  get,
  param,
  patch,
  post, requestBody,
  response
} from '@loopback/rest';
import { SecurityBindings, UserProfile } from '@loopback/security';
import _ from 'lodash';
import { PasswordHasherBindings, TokenServiceBindings } from '../keys';
import {
  UserRepository,
  UsersprofileRepository
} from '../repositories';
import {
  AuthService,
  PasswordHasher,
  RoleService
} from '../services';
import { getUnixTimestamp } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import { CommonResponse } from './specs/response.spec';
import { tCustomerFilter } from '../types';

export class CustomerController {
  constructor(
    @repository(UserRepository)
    public userRepository: UserRepository,
    @repository(UsersprofileRepository)
    public usersprofileRepository: UsersprofileRepository,
    @inject(PasswordHasherBindings.PASSWORD_HASHER)
    public passwordHasher: PasswordHasher,
    @service(AuthService)
    public authService: AuthService,
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    public jwtService: TokenService,
    @service(RoleService)
    public roleService: RoleService,
  ) { }

  @post('/customers')
  @response(200, CommonResponse)
  async create(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    const transaction = await this.userRepository.dataSource.beginTransaction(
      IsolationLevel.READ_COMMITTED,
    );
    try {
      let timestamp = getUnixTimestamp();
      const findPhone = await this.userRepository.findOne({
        where: {
          phone: requestBody.phone,
          status: { inq: [0, 1] }
        }
      });
      if (findPhone) throw new HttpErrors.Conflict('Phone number already exists');
      const findEmail = await this.userRepository.findOne({
        where: {
          email: requestBody.email,
          status: { inq: [0, 1] }
        }
      });
      if (findEmail) throw new HttpErrors.Conflict('Email already exists');
      const getRoleByType = await this.roleService.getRoleByType(5);
      let prepareData: any = _.pick(requestBody, ['phone', 'email']);
      prepareData.roleId = getRoleByType.id;
      prepareData.status = 1; // 1 = active
      prepareData.created = timestamp;
      const save = await this.userRepository.create(prepareData, { transaction });
      let profileData: any = {
        userId: save.id,
        firstName: requestBody.firstName,
        lastName: requestBody.lastName,
        status: 1,
        created: timestamp
      }
      await this.usersprofileRepository.create(profileData, { transaction });
      let userProfileData: any = {
        id: save.id,
        roleId: save.roleId,
        name: requestBody.firstName + ' ' + requestBody.lastName,
      };
      const userProfile = this.authService.convertToUserProfile(userProfileData);
      const token = await this.jwtService.generateToken(userProfile);
      let response: any = {
        token: token
      };
      transaction.commit();
      return Promise.resolve(response);
    } catch (error) {
      transaction.rollback();
      return Promise.reject(error);
    }


  }

  @post('/customers/login')
  @response(200, CommonResponse)
  async login(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
    const getRoleByType = await this.roleService.getRoleByType(5);
    let include = [
      {
        relation: 'role'
      },
      {
        relation: 'usersprofile'
      }
    ]
    // + Find user user list
    const findUser: any = await this.userRepository.findOne({
      include: include,
      where: {
        phone: requestBody.phone,
        status: { inq: [0, 1] },
        roleId: getRoleByType.id
      }
    });
    // - Find user user list
    if (!findUser || findUser?.status == 2) {
      throw new HttpErrors.NotFound(`User doesn't exist`);
    }
    if (findUser?.status == 0) {
      throw new HttpErrors.NotFound(`Your account is deactivated. Please contact administrator`);
    }
    let userProfileData: any = {
      id: findUser.id,
      roleId: findUser.roleId,
      roleType: 5,
      uuid: findUser.uuid,
      name: findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName,
    };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    let response: any = {
      token: token
    };
    return response;
  }

  @get('/customers/me')
  @response(200, CommonResponse)
  @authenticate('jwt')
  async me(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
  ): Promise<Object> {
    const findUser = await this.userRepository.findById(currentUser.id, {
      include: [
        {
          relation: 'role'
        },
        {
          relation: 'usersprofile'
        },
      ]
    });
    if (!findUser) {
      throw new HttpErrors.NotFound("User not found");
    }
    let user: any = Object.assign({}, findUser);
    user.usersprofile.name = user?.usersprofile?.firstName + ' ' + user?.usersprofile?.lastName;
    return user;
  }

  @get('/customers')
  @response(200, CommonResponse)
  async find(
    @param.query.string('searchStr') searchStr?: string,
    @param.query.object('filter') filter?: tCustomerFilter,
  ): Promise<any> {
    const getRoleByType = await this.roleService.getRoleByType(5);
    let records: any[] = [];
    let where: any = { status: { inq: [0, 1] } };
    if(filter?.status){
      where.status = filter.status; 
    }
    where.roleId = getRoleByType.id;
    if (searchStr != undefined && searchStr != '') {
      where.name = {like: '%' + searchStr + '%'};
    }
    let include = [
      {
        relation: 'role'
      },
      {
        relation: 'usersprofile'
      }
    ];
    const findRecords = await this.userRepository.find({
      include: include,
      where: where
    });
    for (const iterator of findRecords) {
      let record: any = Object.assign({}, iterator);
      delete record.password;
      record.usersprofile.name = record?.usersprofile?.firstName + ' ' + record?.usersprofile?.lastName;
      records.push(record);
    }
    let response = {
      data: records
    }
    return Promise.resolve(response);
  }

  @get('/customers/{id}')
  @response(200, CommonResponse)
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Object> {
    const findUser = await this.userRepository.findById(id, {
      include: [
        {
          relation: 'role'
        },
        {
          relation: 'usersprofile'
        }
      ]
    });
    if (!findUser) {
      throw new HttpErrors.NotFound("User not found");
    }
    let user: any = Object.assign({}, findUser);
    user.usersprofile.name = findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName;
    return user;
  }

  @patch('/customers/{id}')
  @response(204, {
    description: 'UserProfile PATCH success',
  })
  async updateProfileById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<Object> {
    const transaction = await this.userRepository.dataSource.beginTransaction(
      IsolationLevel.READ_COMMITTED,
    );
    try {
      let timestamp = getUnixTimestamp();
      const findUser = await this.userRepository.findById(id);
      if (!findUser) {
        throw new HttpErrors.NotFound("User not found");
      }
      let profileData = {
        firstName: requestBody.firstName,
        lastName: requestBody.lastName,
        updated: timestamp
      };
      
      await this.usersprofileRepository.updateAll(profileData, { userId: id }, { transaction });
      let response = {
        message: "Record updated successfully."
      };
      return Promise.resolve(response);
    } catch (error) {
      return Promise.reject(error);
    }
  }





}
