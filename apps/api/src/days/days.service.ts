import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
// import { CreateDayDto } from './dto/create-day.dto';
// import { UpdateDayDto } from './dto/update-day.dto';
import { Day as DayEntity } from './entities/day.entity';
import { Day } from './interfaces/day.interface';
import { User } from '../user/entities/user.entity';

@Injectable()
export class DaysService {
  constructor(
    @InjectRepository(DayEntity)
    private dayRepository: Repository<DayEntity>,

    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  private async ensureDays(user: User) {
    const count = await this.dayRepository.count({
      where: { user: { id: user.id } },
    });
    if (count === 0) {
      const days = Array.from({ length: 365 }, (_, i) =>
        this.dayRepository.create({ dayNumber: i + 1, user }),
      );

      await this.dayRepository.save(days);
    }
  }

  async markDaysAsPaid(amount: number[], email: string) {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.ensureDays(user);

    await this.dayRepository
      .createQueryBuilder()
      .update(DayEntity)
      .set({
        isPaid: true,
        paidAt: new Date(),
      })
      .where('dayNumber IN (:...amount)', { amount })
      .andWhere('userId = :userId', { userId: user.id })
      .execute();

    return true;
  }

  async getAll(email: string): Promise<Day[]> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.ensureDays(user);
    return this.dayRepository.find({
      where: {
        user: { id: user.id },
      },
      order: { dayNumber: 'ASC' },
    });
  }

  async getProgress() {
    const paid = await this.dayRepository.find({ where: { isPaid: true } });
    const total = paid.reduce((s, d) => s + d.dayNumber, 0);
    return { total };
  }

  // async create: CreateDayDto) {
  //   return 'This action adds a new day';
  // }

  // findAll() {
  //   return `This action returns all days`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} day`;
  // }

  // update(id: number, updateDayDto: UpdateDayDto) {
  //   return `This action updates a #${id} day`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} day`;
  // }
}
