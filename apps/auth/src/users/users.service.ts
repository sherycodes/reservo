import { type AuthUser } from '@app/common';
import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto.js';
import { GetUserDto } from './dto/get-user.dto.js';
import { User } from './models/user.schema.js';
import { UsersRepository } from './users.repository.js';

const SALT_ROUNDS = 12;

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(data: CreateUserDto): Promise<AuthUser> {
    await this.ensureEmailIsAvailable(data.email);
    const hashedPassword = await this.hashPassword(data.password);
    const user = await this.usersRepository.create({
      email: data.email,
      password: hashedPassword,
    });
    return this.toAuthUser(user);
  }

  async verifyUser(email: string, password: string): Promise<AuthUser> {
    const user = await this.usersRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.toAuthUser(user);
  }

  async getUser(getUserDto: GetUserDto): Promise<AuthUser> {
    const user = await this.usersRepository.findOne(getUserDto);
    return this.toAuthUser(user);
  }

  private toAuthUser(user: User): AuthUser {
    return { _id: user._id.toHexString(), email: user.email };
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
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
