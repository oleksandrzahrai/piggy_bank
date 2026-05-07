import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity('days')
export class Day {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  dayNumber!: number;

  @Column({ default: false })
  isPaid!: boolean;

  @Column({ nullable: true, type: 'timestamp' })
  paidAt!: Date | null;

  @ManyToOne(() => User, (user) => user.days, {
    onDelete: 'CASCADE',
  })
  user!: User;
}
