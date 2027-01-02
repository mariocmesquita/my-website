import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { type App, type AppTranslation } from '@generated/prisma';
import { FileInterceptor } from '@nestjs/platform-express';
import { type Request, type Response } from 'express';

import { ApiResponse } from '@common/api-response';
import { FirebaseAuthGuard } from '@common/guards/firebase-auth.guard';
import { isValidLocale, resolveLocale } from '@common/locales';
import { ZodValidationPipe } from '@common/pipes/zod-validation.pipe';
import {
  CreateAppSchema,
  UpdateAppSchema,
  UpsertAppTranslationSchema,
  type AppAdminRow,
  type AppDetailRow,
  type AppListRow,
  type AppTranslationRow,
  type CreateAppInput,
  type UpdateAppInput,
  type UpsertAppTranslationInput,
} from './app.schema';
import { isPrefetch } from '../analytics/analytics.util';
import { AppsService } from './app.service';

@Controller('apps')
export class AppsController {
  constructor(private readonly appsService: AppsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getPublishedList(@Query('locale') locale?: string): Promise<ApiResponse<AppListRow[]>> {
    const resolvedLocale = resolveLocale(locale);
    const apps = await this.appsService.getPublishedList(resolvedLocale);
    return { data: apps, message: 'Apps obtidos com sucesso.' };
  }

  @Get('admin')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async getAllApps(): Promise<ApiResponse<AppAdminRow[]>> {
    const apps = await this.appsService.getAll();
    return { data: apps, message: 'Apps obtidos com sucesso.' };
  }

  @Get('admin/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async getAppById(@Param('id') id: string): Promise<ApiResponse<AppAdminRow>> {
    const app = await this.appsService.getById(id);
    return { data: app, message: 'App obtido com sucesso.' };
  }

  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Query('type') type: string,
  ): Promise<ApiResponse<{ url: string }>> {
    if (!file) throw new BadRequestException('Arquivo não enviado.');

    const ALLOWED_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp'];
    if (!ALLOWED_MIMETYPES.includes(file.mimetype)) {
      throw new BadRequestException('Formato inválido. Use JPG, PNG ou WebP.');
    }

    const folder = type === 'icon' ? 'icons' : 'screenshots';
    const url = await this.appsService.uploadFile(
      file.buffer,
      file.mimetype,
      file.originalname,
      folder,
    );
    return { data: { url }, message: 'Arquivo enviado com sucesso.' };
  }

  @Get(':slug/download')
  async download(
    @Param('slug') slug: string,
    @Query('os') os: string | undefined,
    @Query('label') label: string | undefined,
    @Query('src') src: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const file = await this.appsService.resolveDownload(
      slug,
      typeof os === 'string' ? os : undefined,
      typeof label === 'string' ? label : undefined,
    );

    if (req.method !== 'HEAD' && !isPrefetch(req.headers)) {
      await this.appsService.recordDownload({
        ...file,
        src: typeof src === 'string' ? src : undefined,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.redirect(HttpStatus.FOUND, file.url);
  }

  @Get(':slug')
  @HttpCode(HttpStatus.OK)
  async getAppDetail(
    @Param('slug') slug: string,
    @Query('locale') locale?: string,
  ): Promise<ApiResponse<AppDetailRow>> {
    const resolvedLocale = resolveLocale(locale);
    const app = await this.appsService.getPublishedDetail(slug, resolvedLocale);
    return { data: app, message: 'App obtido com sucesso.' };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(FirebaseAuthGuard)
  async createApp(
    @Body(new ZodValidationPipe(CreateAppSchema)) body: CreateAppInput,
  ): Promise<ApiResponse<App>> {
    const app = await this.appsService.createApp(body);
    return { data: app, message: 'App criado com sucesso.' };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async updateApp(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateAppSchema)) body: UpdateAppInput,
  ): Promise<ApiResponse<App>> {
    const app = await this.appsService.updateApp(id, body);
    return { data: app, message: 'App atualizado com sucesso.' };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(FirebaseAuthGuard)
  async deleteApp(@Param('id') id: string): Promise<void> {
    await this.appsService.deleteApp(id);
  }

  @Get(':id/translations/:locale')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async getTranslation(
    @Param('id') id: string,
    @Param('locale') locale: string,
  ): Promise<ApiResponse<AppTranslationRow>> {
    const translation = await this.appsService.getTranslation(id, locale);
    return { data: translation, message: 'Tradução obtida com sucesso.' };
  }

  @Put(':id/translations/:locale')
  @HttpCode(HttpStatus.OK)
  @UseGuards(FirebaseAuthGuard)
  async upsertTranslation(
    @Param('id') id: string,
    @Param('locale') locale: string,
    @Body(new ZodValidationPipe(UpsertAppTranslationSchema))
    body: UpsertAppTranslationInput,
  ): Promise<ApiResponse<AppTranslation>> {
    if (!isValidLocale(locale)) throw new BadRequestException('Locale inválido.');
    const translation = await this.appsService.upsertTranslation(id, locale, body);
    return { data: translation, message: 'Tradução salva com sucesso.' };
  }
}
