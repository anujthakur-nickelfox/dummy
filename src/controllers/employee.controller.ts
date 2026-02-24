import {authenticate, TokenService} from '@loopback/authentication';
import {repository} from '@loopback/repository';
import {post, requestBody, response, HttpErrors, get, patch} from '@loopback/rest';
import {EmployeeRepository, EmployeewalletRepository} from '../repositories';
import {Employee} from '../models';
import { inject, service } from '@loopback/core';
import { AuthService, NotificationService } from '../services';
import { TokenServiceBindings } from '../keys';
import { CommonResponse } from './specs/response.spec';
import { SecurityBindings, UserProfile } from '@loopback/security';

export class EmployeeController {
  constructor(
    @repository(EmployeeRepository)
    public employeeRepository: EmployeeRepository,
    @repository(EmployeewalletRepository)
    public employeewalletRepository: EmployeewalletRepository,
    @service(AuthService)
    public authService:AuthService,
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    public jwtService: TokenService,
    @service(NotificationService)
    public notificationService:NotificationService
  ) {}

  @post('/employee/login')
  @response(200, {
    description: 'Employee login response',
    content: {'application/json': {schema: {type: 'object'}}},
  })
  async login(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              email: {type: 'string'},
              password: {type: 'string'},
            },
            required: ['email', 'password'],
          },
        },
      },
    })
    credentials: {email: string; password: string},
  ): Promise<any> {
    const {email, password} = credentials;

    // 🔍 Find employee by email
    const employee = await this.employeeRepository.findOne({where: {email, status:1}});
    if (!employee) throw new HttpErrors.Unauthorized('Invalid email or password');

    // 🔒 Compare password (plain or hashed)
    const passwordMatches = employee.password
      ? password == employee.password
      : false;

    if (!passwordMatches) throw new HttpErrors.Unauthorized('Invalid email or password');

    // ✅ Return basic profile (exclude password)
    const {password: _, ...profile} = employee.toJSON() as any;
      let userProfileData: any = {
        id: employee.id,
        name: employee.name,
        type:"Employee"
      };
    const userProfile = this.authService.convertToUserProfile(userProfileData);
    const token = await this.jwtService.generateToken(userProfile);
    return {
      message: 'Login successful',
      employee: profile,
      token:token
    };
  }

  @get('/employees/me')
  @response(200, CommonResponse)
  @authenticate('jwt')
  async me(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
  ): Promise<any> {
    // find the logged-in employee by their ID (from JWT)
    const employee = await this.employeeRepository.findById(currentUser.id);

    if (!employee) {
      throw new HttpErrors.NotFound('Employee not found');
    }

    // return plain object (no password field)
    const {password, ...safeEmployee} = employee.toJSON ? employee.toJSON() : employee as any;
    delete safeEmployee.password;
    return {
      success: true,
      message: 'Employee profile retrieved successfully',
      data: safeEmployee,
    };
  }

@patch('/employees/me')
@response(200, CommonResponse)
@authenticate('jwt')
async updateMe(
  @inject(SecurityBindings.USER)
  currentUser: UserProfile,
  @requestBody({
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            name: {type: 'string'},
            phone: {type: 'string'},
            department: {type: 'string'},
            designation: {type: 'string'},
            deviceId:{type:'string'}
          },
        },
      },
    },
  })
  body: Partial<Employee>,
): Promise<any> {
  const employeeId = currentUser.id;

  const employee = await this.employeeRepository.findById(employeeId);
  if (!employee) {
    throw new HttpErrors.NotFound('Employee not found');
  }

  // Prevent password or restricted field updates
  delete (body as any).password;
  delete (body as any).companyId;
  delete (body as any).employeeId;

  await this.employeeRepository.updateById(employeeId, {
    ...body,
    updated: Math.floor(Date.now() / 1000),
  });

  const updated = await this.employeeRepository.findById(employeeId);

  const {password, ...safeEmployee} =
    updated.toJSON ? updated.toJSON() : (updated as any);
  delete safeEmployee.password;

  return {
    success: true,
    message: 'Employee profile updated successfully',
    data: safeEmployee,
  };
}


  @get('/employees/wallet')
  @response(200, CommonResponse)
  @authenticate('jwt')
  async wallet(
    @inject(SecurityBindings.USER)
    currentUser: UserProfile,
  ): Promise<any> {
    // find the logged-in employee by their ID (from JWT)
    const employee = await this.employeewalletRepository.findOne({
      where:{
        employeeId:currentUser.id
      }
    });

    if (!employee) {
      throw new HttpErrors.NotFound('Employee wallet has not been created. Please ask HR to load your wallet');
    }
    return employee
    
  }
}
