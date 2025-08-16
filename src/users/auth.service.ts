import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';

import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';
import { Role } from './user.entity';
import { HashService } from './hash.service';

const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private hashService: HashService,
  ) {}

  async signup(email: string, password: string, role: Role) {
    const users = await this.userService.find(email);

    if (users.length) {
      throw new BadRequestException('Email in use.');
    }

    const hashedPassword = await this.hashService.passwordHasher(password);

    const user = await this.userService.create(email, hashedPassword, role);

    return user;
  }

  async signin(email: string, password: string) {
    const [user] = await this.userService.find(email);

    if (!user) {
      throw new NotFoundException('User not found.');
    }
    const [salt, storedHash] = user.password.split('.');

    const hash = (await scrypt(password, salt, 32)) as Buffer;
    if (storedHash !== hash.toString('hex')) {
      throw new BadRequestException('Wrong password');
    }
    return user;
  }
}
