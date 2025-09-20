import { Module } from '@nestjs/common';
import { ModuleService } from './module.service';
import { ModuleController } from './module.controller';
import { ModuleRepository } from './module.repo';

@Module({
  controllers: [ModuleController],
  providers: [ModuleService,ModuleRepository],
})
export class ModuleModule {}
