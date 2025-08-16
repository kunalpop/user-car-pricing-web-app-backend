import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

@Injectable()
export class HashService {
  async passwordHasher(password) {
    //Hash the user password
    //Generate a salt
    const salt = randomBytes(8).toString('hex');
    //hash password
    const hash = (await scrypt(password, salt, 32)) as unknown as Buffer;
    //combine salt and hashed password

    const hashedPassword = salt + '.' + hash.toString('hex');

    return hashedPassword;
  }
}
