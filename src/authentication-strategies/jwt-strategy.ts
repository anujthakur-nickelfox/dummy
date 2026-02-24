import {AuthenticationStrategy} from '@loopback/authentication';
import {inject} from '@loopback/core';
import {HttpErrors, Request} from '@loopback/rest';
import {UserProfile} from '@loopback/security';
import {TokenServiceBindings} from '../keys';
import {JWTService} from '../services/jwt.service';
import {AuthService} from '../services/auth.service';
import { AdminusersRepository } from '../repositories';
import { repository } from '@loopback/repository';

export class JWTStrategy implements AuthenticationStrategy {
  constructor(
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    public jwtService: JWTService,
    @inject('services.AuthService')
    public authService: AuthService,
    @repository(AdminusersRepository)
    public adminUserRepository: AdminusersRepository,
  ) { }
  name: string = 'jwt';
  async authenticate(request: Request): Promise<UserProfile | undefined> {
    const token: string = this.extractCredentials(request);
    const userProfile = await this.jwtService.verifyToken(token);
    const foundUser = userProfile.isAdmin ? await this.adminUserRepository.findById(userProfile.id) : await this.authService.findUserById(userProfile.id);
    // if (foundUser.status != 1) {
    //   throw new HttpErrors.Unauthorized(`Your account is deactivated. Please contact administrator`);
    // }
    return Promise.resolve(userProfile);
  }
  extractCredentials(request: Request): string {
    if (!request.headers.authorization) {
      throw new HttpErrors.Unauthorized('Authorization header is missing');
    }

    const authHeaderValue = request.headers.authorization;

    // authorization  : Bearer xxxc..yyy..zzz

    if (!authHeaderValue.startsWith('Bearer')) {
      throw new HttpErrors.Unauthorized(`Authorization header is not of type of 'Bearer'.`);
    }
    const parts = authHeaderValue.split(' ');
    if (parts.length !== 2) {
      throw new HttpErrors.Unauthorized(`
     Authorization header has too many parts. It must follow this pattern 'Bearer xx.yy.zz' where xx.yy.zz should be valid token
    `);
    }
    const token = parts[1];
    return token;
  }
}
