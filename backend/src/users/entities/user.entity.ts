import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation, Unique } from 'typeorm';
import { SearchEntity } from '../../searches/entities/search.entity.js';

@Entity('users')
@Check('chk_users_username', 'length("username") BETWEEN 3 AND 30')
@Unique('uq_users_username', ['username'])
@Unique('uq_users_email', ['email'])
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', collation: 'NOCASE' })
  username: string;

  @Column({ type: 'text', collation: 'NOCASE', nullable: true })
  email: string | null;

  @Column({ name: 'created_at', type: 'text', default: () => "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" })
  createdAt: string;

  @OneToMany(() => SearchEntity, (search) => search.user)
  searches: Relation<SearchEntity[]>;
}
