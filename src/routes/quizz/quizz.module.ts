import { Module } from '@nestjs/common';
import { QuizzService } from './quizz.service';
import { QuizzController } from './quizz.controller';
import { QuizzRepository } from './quizz.repo';

@Module({
  controllers: [QuizzController],
  providers: [QuizzService,QuizzRepository],
})
export class QuizzModule {}
