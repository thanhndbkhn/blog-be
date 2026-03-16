import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PresignDto } from './dto/presign.dto';
import { UploadService } from './upload.service';

@Controller('admin/upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly upload: UploadService) {}

  /** Presigned PUT — browser gọi PUT uploadUrl với body = file, header Content-Type trùng contentType */
  @Post('presign')
  presign(@Body() dto: PresignDto) {
    return this.upload.presignPut(dto.contentType, dto.filename);
  }
}
