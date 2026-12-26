import { type MiddlewareConsumer, Module, type NestModule, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { parseJsonBody } from '../common/json-body.middleware.js';
import { DatabaseModule } from '../database/database.module.js';
import { UsersModule } from '../users/users.module.js';
import { SearchEntity } from './entities/search.entity.js';
import { SearchesController } from './searches.controller.js';
import { SearchesRepository } from './searches.repository.js';
import { SearchesService } from './searches.service.js';

@Module({
  imports: [DatabaseModule, TypeOrmModule.forFeature([SearchEntity]), UsersModule],
  controllers: [SearchesController],
  providers: [SearchesService, SearchesRepository],
})
export class SearchesModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(parseJsonBody).forRoutes({ path: 'searches', method: RequestMethod.POST });
  }
}
