import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Day } from '../../days/entities/day.entity';

@Entity({ name: 'user' })
export class User {
  @PrimaryColumn({
    name: 'email',
    type: 'character varying',
    unique: true,
  })
  email!: string;

  @PrimaryGeneratedColumn()
  id!: string;

  @Column({
    default: false,
    name: 'verified_email',
  })
  verifiedEmail!: boolean;

  @Column({
    name: 'name',
    type: 'character varying',
    length: 64,
    nullable: true,
  })
  name!: string;

  @Column({
    name: 'given_name',
    type: 'character varying',
    length: 64,
    nullable: true,
  })
  givenName!: string;

  @Column({
    name: 'family_name',
    type: 'character varying',
    length: 64,
    nullable: true,
  })
  familyName!: string;

  @Column()
  idp!: string;

  // @Column({ default: true })
  // isActive: boolean;

  // @Column({ nullable: true })
  // social_channel: string;

  // @Column({ nullable: true })
  // avatar: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Day, (day) => day.user)
  days!: Day[];
}
