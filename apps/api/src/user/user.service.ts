import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { LoginIdpData } from './interfaces/LoginIdpData.interface';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findOne(email: string): Promise<User> {
    return this.userRepository.findOne({ where: { email } });
  }

  async create(data: LoginIdpData): Promise<User> {
    const user: User = this.userRepository.create(data);
    return this.userRepository.save(user);
  }

  async update(data: LoginIdpData): Promise<User> {
    const email = data.email;
    await this.userRepository.update({ email: email }, data);
    return this.userRepository.findOne({ where: { email } });
  }

  async createOrUpdate(data: LoginIdpData): Promise<User | null> {
    let user = await this.findOne(data.email);
    if (!user) {
      user = await this.create(data);
      return user;
    } else {
      user = await this.update(data);
      return user;
    }
  }

  async remove(email: string): Promise<void> {
    await this.userRepository.delete(email);
  }
}
