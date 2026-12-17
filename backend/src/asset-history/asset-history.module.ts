import { Module } from '@nestjs/common';

import { AssetHistoryService } from './asset-history.service';
import { AssetHistoryController } from './asset-history.controller';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AssetHistoryController],
  providers: [AssetHistoryService],
  exports: [AssetHistoryService],
})
export class AssetHistoryModule {}