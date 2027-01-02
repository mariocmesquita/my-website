import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { type Request } from 'express';

import { ApiResponse } from '@common/api-response';
import { FirebaseAuthGuard } from '@common/guards/firebase-auth.guard';
import { ZodValidationPipe } from '@common/pipes/zod-validation.pipe';
import {
  PageViewInputSchema,
  StatsQuerySchema,
  type DownloadStats,
  type PageViewInput,
  type StatsQuery,
  type ViewStats,
} from './analytics.schema';
import { isPrefetch } from './analytics.util';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('views')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async recordView(
    @Body(new ZodValidationPipe(PageViewInputSchema)) body: PageViewInput,
    @Req() req: Request,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ): Promise<void> {
    if (isPrefetch(req.headers)) return;
    await this.analyticsService.recordPageView({ view: body, ip, userAgent });
  }

  @Get('downloads')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async getDownloadStats(
    @Query(new ZodValidationPipe(StatsQuerySchema)) query: StatsQuery,
  ): Promise<ApiResponse<DownloadStats>> {
    const stats = await this.analyticsService.getDownloadStats(query.days);
    return { data: stats, message: 'Estatísticas de downloads obtidas com sucesso.' };
  }

  @Get('views')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async getViewStats(
    @Query(new ZodValidationPipe(StatsQuerySchema)) query: StatsQuery,
  ): Promise<ApiResponse<ViewStats>> {
    const stats = await this.analyticsService.getViewStats(query.days);
    return { data: stats, message: 'Estatísticas de visitas obtidas com sucesso.' };
  }
}
