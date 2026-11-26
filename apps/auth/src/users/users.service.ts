import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from './models/user.schema.js';
import { UsersRepository } from './users.repository.js';

const SALT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(data: CreateUserDto): Promise<User> {
    await this.ensureEmailIsAvailable(data.email);
    const hashedPassword = await this.hashPassword(data.password);
    return this.usersRepository.create({ ...data, password: hashedPassword });
  }

  async verifyUser(
    email: string,
    password: string,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _userPassword, ...result } = user;
    return result;
  }

  private async hashPassword(password: string): Promise<string> {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return hashedPassword;
  }

  private async ensureEmailIsAvailable(email: string): Promise<void> {
    try {
      await this.usersRepository.findOne({ email });
    } catch (err) {
      if (err instanceof NotFoundException) {
        return;
      }
      throw err;
    }

    throw new ConflictException('Email already exists');
  }
}
