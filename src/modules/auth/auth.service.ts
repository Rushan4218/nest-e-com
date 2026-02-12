import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { PasswordUtil } from 'src/utils/password.util';
import { JwtService } from '@nestjs/jwt';
import { User } from 'generated/prisma/client';
import { AuthRepository } from './auth.repository';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepo: AuthRepository,
    private readonly jwtService: JwtService,
  ) {}

  //helper for generating JWT token
  private generateJwt(user: User) {
    return this.jwtService.sign({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  async login(dto: LoginDto) {
    const user = await this.authRepo.findByEmail(dto.email);
    // Do not leak user information in login, just say invalid creds
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const isValid = await PasswordUtil.verify(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid Credentials.');
    }
    return { access_token: this.generateJwt(user) };
  }
  async register() {}
}
