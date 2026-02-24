import { post, requestBody, response, HttpErrors, get } from '@loopback/rest';
import { repository } from '@loopback/repository';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { AdminrolesRepository, AdminusersRepository, UserRepository } from '../repositories';
import { authenticate, TokenService } from '@loopback/authentication';
import { inject, service } from '@loopback/core';
import { SecurityBindings, UserProfile } from '@loopback/security';
import { AuthService, JWTService } from '../services';
import { TokenServiceBindings } from '../keys';


//For admin
export class AuthController {
  constructor(
    @repository(AdminusersRepository)
    private userRepo: AdminusersRepository,
    @repository(AdminrolesRepository)
    private roleRepo: AdminrolesRepository,
    @service(AuthService)
    private authService:AuthService,
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    public jwtService: TokenService,
  ) {}

  @post('/auth/login')
  @response(200, { description: 'Login success' })
  async login(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              email: { type: 'string' },
              password: { type: 'string' },
            },
            required: ['email', 'password'],
          },
        },
      },
    })
    creds: { email: string; password: string },
  ) {
    const user = await this.userRepo.findOne({ where: { email: creds.email,status:1 } });
    if (!user) throw new HttpErrors.NotFound('User not found');

    const valid = await bcrypt.compare(creds.password, user.password);
    if (!valid) throw new HttpErrors.Unauthorized('Invalid password');

    const role = user.roleId ? await this.roleRepo.findById(user.roleId) : null;
    const userProfile = this.authService.convertToUserProfile({
      id: user.id,
      name: user.name,
      roleId: user.roleId,
      created:user.created,
      isAdmin:true
    });
    const token = await this.jwtService.generateToken(userProfile);

    return {
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: role ? role.name : null,
        permissions: role ? role.permissions : [],
      },
    };
  }

@get('/me')
@authenticate('jwt')
async getProfile(
  @inject(SecurityBindings.USER) user: UserProfile,
) {
  const dbUser = await this.userRepo.findById(user.id);
  const role = await this.roleRepo.findById(dbUser.roleId)
  return {
    ...dbUser,
    role: role || [],
  };
}

}
