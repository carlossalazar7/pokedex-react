import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity.js';

@Entity('searches')
@Check('chk_searches_term_or_type', `"term" <> '' OR "type_filter" IS NOT NULL`)
@Index('idx_searches_created', ['createdAt', 'id'])
@Index('idx_searches_user', ['userId', 'createdAt', 'id'])
export class SearchEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'integer' })
  userId: number;

  @ManyToOne(() => UserEntity, (user) => user.searches, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_searches_user' })
  user: Relation<UserEntity>;

  @Column({ type: 'text' })
  term: string;

  @Column({ name: 'type_filter', type: 'text', nullable: true })
  typeFilter: string | null;

  @Column({ name: 'created_at', type: 'text', default: () => "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" })
  createdAt: string;
}
