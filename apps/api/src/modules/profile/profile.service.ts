import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { type Profile, type ProfileTranslation } from '@generated/prisma';
import * as path from 'path';
import { getStorage } from 'firebase-admin/storage';
import { uuidv7 } from 'uuidv7';

import { env } from '@my-website/env';

import {
  type ProfileRow,
  type ProfileTranslationRow,
  type UpdateProfileInput,
  type UpsertProfileTranslationInput,
} from './profile.schema';
import { ProfileRepository } from './profile.repository';

@Injectable()
export class ProfileService {
  private readonly logger = new Logger(ProfileService.name);

  constructor(private readonly profileRepository: ProfileRepository) {}

  async getProfile(locale = 'en'): Promise<ProfileRow> {
    const profile = await this.profileRepository.findProfile(locale);
    if (!profile) throw new NotFoundException('Perfil não encontrado.');
    return profile;
  }

  async updateProfile(data: UpdateProfileInput): Promise<Profile> {
    this.logger.log('Atualizando perfil.');
    return this.profileRepository.upsertProfile(data);
  }

  async uploadPhoto(buffer: Buffer, mimetype: string, originalName: string): Promise<string> {
    this.logger.log('Fazendo upload da foto do perfil.');
    const ext = path.extname(originalName) || '.jpg';
    const fileName = `profile/${uuidv7()}${ext}`;
    const bucket = getStorage().bucket(env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
    const file = bucket.file(fileName);
    await file.save(buffer, {
      metadata: { contentType: mimetype, cacheControl: 'public, max-age=31536000, immutable' },
    });
    const encodedPath = encodeURIComponent(fileName);
    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media`;
  }

  async getTranslation(locale: string): Promise<ProfileTranslationRow> {
    return this.profileRepository.findTranslation(locale);
  }

  async upsertTranslation(
    locale: string,
    data: UpsertProfileTranslationInput,
  ): Promise<ProfileTranslation> {
    this.logger.log(`Salvando tradução do perfil: ${locale}`);
    return this.profileRepository.upsertTranslation(locale, data);
  }
}
