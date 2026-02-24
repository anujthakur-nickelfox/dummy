import { TokenService, authenticate } from '@loopback/authentication';
import { inject, service } from '@loopback/core';
import { IsolationLevel, repository } from '@loopback/repository';
import {
  HttpErrors,
  get,
  getModelSchemaRef,
  param,
  patch,
  post, requestBody,
  response
} from '@loopback/rest';
import { SecurityBindings, UserProfile } from '@loopback/security';
import _ from 'lodash';
import { PasswordHasherBindings, TokenServiceBindings } from '../keys';
import {
  OtpverificationRepository,
  UserRepository,
  UsersprofileRepository
} from '../repositories';
import {
  AuthService,
  FileUploadService,
  OtplessService,
  PasswordHasher,
  RoleService
} from '../services';
import { generateOTP, getUnixTimestamp } from '../utils';
import { CommonRequestBody } from './specs/request.spec';
import { CommonResponse } from './specs/response.spec';
import { User } from '../models';


export class UserController {
  constructor(
    @repository(UserRepository)
    public userRepository: UserRepository,
    @repository(OtpverificationRepository)
    public otpverificationRepository: OtpverificationRepository,
    @inject(PasswordHasherBindings.PASSWORD_HASHER)
    public passwordHasher: PasswordHasher,
    @service(AuthService)
    public authService: AuthService,
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    public jwtService: TokenService,
    @service(RoleService)
    public roleService: RoleService,
    @service(OtplessService)
    public otplessService: OtplessService,
    @repository(UsersprofileRepository)
    public usersprofileRepository: UsersprofileRepository,
    @service(FileUploadService)
    public fileUploadService: FileUploadService
  ) { }

  @post('/users')
  @response(200, {
    description: 'Offer model instance',
    content: { 'application/json': { schema: getModelSchemaRef(User) } },
  })
  async create(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(User, {
            title: 'NewUser',
            exclude: ['id'],
          }),
        },
      },
    })
    user: Omit<User, 'id'>,
  ): Promise<User> {
    let timestamp = getUnixTimestamp();
    if (user.password) {
      user.password = await this.passwordHasher.hashPassword(user.password);
    }
    if (user.userType) {
      const role = await this.roleService.getRoleByType(user.userType);
      user.roleId = role.id;
      delete user.userType
    }
    if (!user.authType) user.authType = 1;
    user.created = timestamp;
    user.status = 1;
    return this.userRepository.create(user);
  }

  @post('/users/signup')
  @response(200, CommonResponse)
  async signup(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<object> {
    try {
      let timestamp = getUnixTimestamp();
      const findEmail = await this.userRepository.findOne({
        where: {
          email: requestBody.email,
          status: { inq: [0, 1] }
        }
      });
      if (findEmail) {
        return this.loginWithGoogle(requestBody)
      }
      let prepareData: any = _.pick(requestBody, ['email', 'phone']);
      if (requestBody.userType) {
        const role = await this.roleService.getRoleByType(requestBody.userType);
        prepareData.roleId = role.id;
        delete requestBody.userType
      }
      prepareData.authType = requestBody.authType ?? 1;
      prepareData.created = timestamp;
      prepareData.status = 1;
      const save = await this.userRepository.create(prepareData);
      let profileData: any = {
        userId: save.id,
        firstName: requestBody.firstName,
        lastName: requestBody.lastName,
        status: 1,
        created: timestamp
      }
      await this.usersprofileRepository.create(profileData);
      // let data = {
      //   phoneNumber: requestBody.phone
      // }
      // let otpData = await this.otplessService.sendOTP(data);
      // let response: any = {
      //   message: "SMS sent successfully.",
      //   otpData: otpData
      // };
      const findUser: any = await this.userRepository.findOne({
        include: [
          {
            relation: 'usersprofile'
          },
          {
            relation: 'role'
          }
        ],
        where: {
          phone: requestBody.phone,
          status: {
            inq: [0, 1]
          }
        }
      });
      let fullName = findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName;
      let userProfileData: any = {
        id: findUser.id,
        roleId: findUser.roleId,
        name: fullName,
        type: findUser?.role?.type
      };
      const userProfile = this.authService.convertToUserProfile(userProfileData);
      const token = await this.jwtService.generateToken(userProfile);

      let response: any = {
        message: "The user has been registered successfully",
        token: token
      }
      return response;
    } catch (error) {
      return Promise.reject(error);
    }


  }


  @post('/users/admin/login')
  @response(200, CommonResponse)
  async adminLogin(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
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
        email: requestBody.email,
        status: 1,
      }
    });

    // - Find user user list
    if (!findUser || findUser?.status == 2) {
      throw new HttpErrors.NotFound(`User doesn't exist`);
    }
    // if (findUser?.status == 0) {
    //   throw new HttpErrors.NotFound(`Your account is deactivated. Please contact administrator`);
    // }
    // + Checking password
    let passwordMatch = await this.passwordHasher.comparePassword(
      requestBody.password,
      findUser.password,
    );
    // + Checking password
    if (!passwordMatch) throw new HttpErrors.NotFound('Invalid user/password');
    //- Checking password
    let fullName = findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName;
    let userProfileData: any = {
      id: findUser.id,
      roleId: findUser.roleId,
      name: fullName,
      type: findUser?.role?.type
    };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    let response: any = {
      token: token
    };
    return response;
  }

  @post('/users/signin/google')
  @response(200, CommonResponse)
  async loginWithGoogle(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
    let include = [
      {
        relation: 'usersprofile'
      },
      {
        relation: 'role'
      }
    ]
    let where: any = {
      status: { neq: 2 },
      authType: 2
    }
    if (requestBody.email) {
      where.email = requestBody.email
    }
    // + Find user user list
    const findUser: any = await this.userRepository.findOne({
      include: include,
      where: where
    });
    // - Find user user list
    if (!findUser) {
      throw new HttpErrors.NotFound(`User doesn't exist`);
    }
    if (findUser?.status == 0) {
      throw new HttpErrors.NotFound(`Your account is deactivated. Please contact administrator`);
    }
    let data = {
      phoneNumber: findUser.phone
    }
    let fullName = findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName;
    let userProfileData: any = {
      id: findUser.id,
      roleId: findUser.roleId,
      name: fullName,
      type: findUser?.role?.type
    };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    let response: any = {
      token: token
    };
    return response;
  }

  @post('/users/otp/login')
  @response(200, CommonResponse)
  async loginWithOTP(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
    let include = [
      {
        relation: 'usersprofile'
      },
      {
        relation: 'role'
      }
    ]
    let where: any = {
      status: { neq: 2 }
    }
    if (requestBody.phone) {
      where.phone = requestBody.phone
    }
    // + Find user user list
    const findUser: any = await this.userRepository.findOne({
      include: include,
      where: where
    });
    // - Find user user list
    if (!findUser) {
      throw new HttpErrors.NotFound(`User doesn't exist`);
    }
    if (findUser?.status == 0) {
      throw new HttpErrors.NotFound(`Your account is deactivated. Please contact administrator`);
    }
    let data = {
      phoneNumber: findUser.phone
    }
    let otpData = await this.otplessService.sendOTP(data);
    let response: any = {
      message: "SMS sent successfully.",
      otpData: otpData
    };
    return response;
  }

  @post('users/otp/verify')
  @response(200, CommonResponse)
  async verifyOTP(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
    let data = {
      orderId: requestBody.orderId,
      otp: 1234,
      phoneNumber: requestBody.phone
    }
    // const otpData = await this.otplessService.verifyOTP(data);
    // if (!otpData) {
    //   throw new HttpErrors.BadRequest(`Otp does not match`);
    // }
    let include = [
      {
        relation: 'usersprofile'
      },
      {
        relation: 'role'
      }
    ]
    const findUser: any = await this.userRepository.findOne({
      include: include,
      where: {
        phone: requestBody.phone,
        status: {
          inq: [0, 1]
        }
      }
    });
    if (findUser.status == 0) {
      await this.changeStatusById(findUser.id, { status: 1 });
    }
    let fullName = findUser?.usersprofile?.firstName + ' ' + findUser?.usersprofile?.lastName;
    let userProfileData: any = {
      id: findUser.id,
      roleId: findUser.roleId,
      name: fullName,
      type: findUser?.role?.type
    };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    let response: any = {
      token: token
    };
    return response;
  }

  @get('/users/me')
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
        }, {
          relation: 'addresses'
        }
      ]
    });
    if (!findUser) {
      throw new HttpErrors.NotFound("User not found");
    }
    let user: any = Object.assign({}, findUser);
    if (findUser?.usersprofile?.documents) {
      if (findUser?.usersprofile?.documents) {
        let keys = Object.keys(findUser?.usersprofile?.documents)
        for (let i = 0; i < keys.length; i++) {
          const presignedUrl = await this.fileUploadService.getSignedUrl(user.usersprofile.documents[keys[i]]);
          user.usersprofile.documents[keys[i] + "Url"] = presignedUrl
        }
      }
    }
    return user;
  }

  @get('/users')
  @response(200, {
    description: 'Array of User model instances',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(User, { includeRelations: true }),
        },
      },
    },
  })
  async find(
    @param.query.object('filter') filter?: any,
  ): Promise<any> {
    let include = [
      {
        relation: 'role'
      },
      {
        relation: 'usersprofile'
      },
      {
        relation: 'areaallotments'
      },
      {
        relation: 'addresses'
      }
    ]
    let where: any = {
      status: { neq: 2 },
    }
    // if (filter.userType) {
    //   const role = await this.roleService.getRoleByType(filter.userType);
    //   where.roleId = role.id;
    // }
    return this.userRepository.find({
      include: include,
      where: where,
    });
  }

  @get('/users/{id}')
  @response(200, {
    description: 'User model instance',
    content: {
      'application/json': {
        schema: getModelSchemaRef(User, { includeRelations: true }),
      },
    },
  })
  async findById(
    @param.path.string('id') id: string,
  ): Promise<Object> {
    let include = [
      {
        relation: 'role'
      },
      {
        relation: 'usersprofile'
      },
      {
        relation: 'bankaccounts'
      },
      {
        relation: 'addresses'
      }
    ]

    let resp = await this.userRepository.findById(id, {
      include: include
    });

    if (resp.usersprofile.documents) {
      let keys = Object.keys(resp.usersprofile.documents)
      for (let i = 0; i < keys.length; i++) {
        const presignedUrl = await this.fileUploadService.getSignedUrl(resp.usersprofile.documents[keys[i]]);
        resp.usersprofile.documents[keys[i] + "Url"] = presignedUrl
      }
    }
    return resp;
  }

  @patch('/users/{id}/change-status')
  @response(204, {
    description: 'User PATCH success',
  })
  async changeStatusById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<void> {
    let timestamp = getUnixTimestamp();
    let prepareData: any = _.pick(requestBody, ['status']) // prepare updated data.
    prepareData.updated = timestamp;
    await this.userRepository.updateById(id, prepareData);
  }

  @post('/users/exist')
  @response(204, {
    description: 'User PATCH success',
  })
  async checkExistency(
    @requestBody(CommonRequestBody)
    requestBody: any,
  ): Promise<any> {
    let where = {
      phone: requestBody.phone,
      status: { neq: 2 }
    };
    const findUser = await this.userRepository.findOne({
      where: where
    });
    if (!findUser) {
      throw new HttpErrors.NotFound(`User doesn't exist.`);
    }
    let response = {
      message: 'User exist',
      id: findUser.id,
      roleId: findUser.roleId
    };
    return response;
  }


  @patch('/users/me')
  @response(204, {
    description: 'Usersprofile PATCH success',
  })
  @authenticate('jwt')
  async updateProfile(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
    @requestBody(CommonRequestBody)
    user: any,
    
  ): Promise<void> {
    user.updated = getUnixTimestamp();
    if(user.password){
      user.password = await this.passwordHasher.hashPassword(user.password)
    }
    await this.userRepository.updateById(currentUser.id, user);
  }


  @patch('/users/{id}')
  @response(204, {
    description: 'Usersprofile PATCH success',
  })
  async updateById(
    @param.path.string('id') id: string,
    @requestBody(CommonRequestBody)
    user: any,
  ): Promise<void> {
    user.updated = getUnixTimestamp();
    await this.userRepository.updateById(id, user);
  }

  @post('/users/login')
  @response(200, CommonResponse)
  async login(
    @requestBody(CommonRequestBody)
    requestBody: any
  ): Promise<any> {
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
        status: 1,
      }
    });
    

    // - Find user user list
    if (!findUser || findUser?.status == 2) {
      throw new HttpErrors.NotFound(`User doesn't exist`);
    }
    // if (findUser?.status == 0) {
    //   throw new HttpErrors.NotFound(`Your account is deactivated. Please contact administrator`);
    // }
    // + Checking password
    let passwordMatch = await this.passwordHasher.comparePassword(
      requestBody.password,
      findUser.password,
    );
    // + Checking password
    if (!passwordMatch) throw new HttpErrors.NotFound('Invalid user/password');
    //- Checking password
    let fullName = (findUser?.usersprofile?.firstName ?? "") + ' ' + (findUser?.usersprofile?.lastName ?? "");
    let userProfileData: any = {
      id: findUser.id,
      roleId: findUser.roleId,
      name: fullName.trim(),
      type: findUser?.role?.type
    };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    let response: any = {
      token: token
    };
    return response;
  }
}
