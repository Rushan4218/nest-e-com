import {
  Post,
  Controller,
  Body,
  Res,
  Get,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import type { Request, Response } from 'express';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token } = await this.authService.login(dto);
    res.cookie('access_token', access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // one day
      sameSite: 'lax',
      domain: process.env.COOKIE_DOMAIN,
    });
    return { message: 'Logged in successfully' };
  }

  @HttpCode(HttpStatus.OK)
  @Get('me')
  async me(@Req() req: Request) {
    return req.user;
  }
}
