import { Module } from '@nestjs/common';

import { FirebaseModule } from '@common/firebase/firebase.module';
import { AppsController } from './app.controller';
import { AppsRepository } from './app.repository';
import { AppsService } from './app.service';

@Module({
  imports: [FirebaseModule],
  controllers: [AppsController],
  providers: [AppsService, AppsRepository],
})
export class AppsModule {}
