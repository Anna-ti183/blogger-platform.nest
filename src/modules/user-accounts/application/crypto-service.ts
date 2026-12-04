import { Injectable } from '@nestjs/common';
import  argon2  from 'argon2';


@Injectable()
export class CryptoService {
    //создать хэш пароля
  async createPasswordHash(password: string): Promise<string> {

   const passwordHash = await argon2.hash(password) //соль генерируется автоматически

   return passwordHash;
  }

  //проверить пароль
  comparePasswords(args: { password: string; hash: string }): Promise<boolean> {
    return argon2.verify(args.hash, args.password );
  }
}