import { BadRequestException, Injectable } from '@nestjs/common';
import { TransactionRunner } from '../database/transaction-runner.js';
import { UsersService } from '../users/users.service.js';
import type { NewSearch, SearchPage, SearchQuery, SearchRecord } from './search.model.js';
import { SearchesRepository } from './searches.repository.js';

@Injectable()
export class SearchesService {
  constructor(
    private readonly searches: SearchesRepository,
    private readonly users: UsersService,
    private readonly transactions: TransactionRunner,
  ) {}

  /** Un usuario que no existe no es un error: su historial está vacío. */
  async list({ user, page, pageSize }: SearchQuery): Promise<SearchPage> {
    const owner = user ? await this.users.findByIdentifier(user) : null;
    if (user && !owner) return { items: [], total: 0, page, pageSize };
    const { items, total } = await this.searches.findPage({ userId: owner?.id ?? null, page, pageSize });
    return { items, total, page, pageSize };
  }

  async record({ username, email, term, typeFilter }: NewSearch): Promise<SearchRecord> {
    if (!term && !typeFilter) throw new BadRequestException('Indica "term" o "typeFilter".');
    return this.transactions.run(async (manager) => {
      const { id: userId } = await this.users.findOrCreate({ username, email }, manager);
      return this.searches.create({ userId, term, typeFilter }, manager);
    });
  }
}
