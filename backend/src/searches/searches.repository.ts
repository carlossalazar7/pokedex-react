import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import { SearchEntity } from './entities/search.entity.js';
import type { SearchRecord } from './search.model.js';

type SearchRow = Pick<SearchEntity, 'userId' | 'term' | 'typeFilter'>;
type PageOptions = { userId: number | null; page: number; pageSize: number };

function toSearchRecord({ id, user, term, typeFilter, createdAt }: SearchEntity): SearchRecord {
  return { id, username: user.username, email: user.email, term, typeFilter, createdAt };
}

@Injectable()
export class SearchesRepository {
  constructor(@InjectRepository(SearchEntity) private readonly searches: Repository<SearchEntity>) {}

  async create(row: SearchRow, manager: EntityManager): Promise<SearchRecord> {
    const searches = manager.getRepository(SearchEntity);
    const { id } = await searches.save({ ...row });
    const created = await searches.findOneOrFail({ where: { id }, relations: { user: true } });
    return toSearchRecord(created);
  }

  async findPage({ userId, page, pageSize }: PageOptions): Promise<{ items: SearchRecord[]; total: number }> {
    const query = this.searches
      .createQueryBuilder('search')
      .innerJoinAndSelect('search.user', 'user')
      .orderBy('search.createdAt', 'DESC')
      .addOrderBy('search.id', 'DESC')
      .limit(pageSize)
      .offset((page - 1) * pageSize);
    if (userId !== null) query.where('search.userId = :userId', { userId });
    const [entities, total] = await query.getManyAndCount();
    return { items: entities.map(toSearchRecord), total };
  }
}
