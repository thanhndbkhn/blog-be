import { Controller, Get, Param } from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsPublicController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  list() {
    return this.posts.listPublished();
  }

  @Get('by-slug/:slug')
  bySlug(@Param('slug') slug: string) {
    return this.posts.getPublishedBySlug(slug);
  }
}
