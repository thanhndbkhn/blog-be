import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

type ReqUser = { id: string; email: string; role: string };

@Controller('admin/posts')
@UseGuards(JwtAuthGuard)
export class PostsAdminController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  list(@Req() req: Request & { user: ReqUser }) {
    return this.posts.listMine(req.user.id);
  }

  @Get(':id')
  one(@Param('id') id: string, @Req() req: Request & { user: ReqUser }) {
    return this.posts.getMine(id, req.user.id);
  }

  @Post()
  create(
    @Body() dto: CreatePostDto,
    @Req() req: Request & { user: ReqUser },
  ) {
    return this.posts.create(req.user.id, dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @Req() req: Request & { user: ReqUser },
  ) {
    return this.posts.update(id, req.user.id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: Request & { user: ReqUser }) {
    return this.posts.remove(id, req.user.id);
  }
}
