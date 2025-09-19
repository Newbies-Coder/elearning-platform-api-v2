import { Module } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { LessonController } from './lesson.controller';
import { LessonRepository } from './lesson.repo';

@Module({
  controllers: [LessonController],
  providers: [LessonService,LessonRepository],
})
export class LessonModule {}
