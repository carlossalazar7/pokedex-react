import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';

/** Con SQLite hay una sola conexión: sin esta cola, dos transacciones simultáneas se mezclarían. */
@Injectable()
export class TransactionRunner {
  private previous: Promise<unknown> = Promise.resolve();

  constructor(private readonly dataSource: DataSource) {}

  run<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    const current = this.previous.then(() => this.dataSource.transaction(work));
    // `allSettled`: si esta falla, el error le llega a quien la pidió y la cola sigue.
    this.previous = Promise.allSettled([current]);
    return current;
  }
}
