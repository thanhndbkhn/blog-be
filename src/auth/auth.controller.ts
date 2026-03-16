import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

type ReqUser = { id: string; email: string; role: string };

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  /** Thông tin user đang đăng nhập (Bearer JWT) */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: Request & { user: ReqUser }) {
    return { user: req.user };
  }
}
