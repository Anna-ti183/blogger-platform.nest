import { Module } from '@nestjs/common';
import { UsersController } from './api/users-controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './domain/user-entity.js';
import { UsersQueryRepository } from './infrastucture/query/users-query.repository.js';
import { UsersService } from './application/users-service.js';
import { UsersRepository } from './infrastucture/users-repository.js';
import { Argon2Service } from './adapters/argon2-service.js';
import { AuthController } from './api/auth-controller.js';
import { AuthService } from './application/auth-service.js';
import { EmailExamples } from './adapters/email.service.js';
import { NodemailerService } from './adapters/nodemailer.service.js';
import { LocalStrategy } from './guards/local/local.strategy.js';
import { CryptoService } from './application/crypto-service.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';
import { AuthQueryRepository } from './infrastucture/query/auth-query.repository.js';
import { JwtStrategy } from './guards/bearer/jwt.strategy.js';



@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('SECRET_KEY'),
        signOptions: {
          expiresIn: configService.get<StringValue>('AC_TIME'),
        },
      }),
    }),
  ],
  controllers: [UsersController, AuthController],
  providers: [
    UsersService, UsersRepository, UsersQueryRepository,
    Argon2Service, EmailExamples, NodemailerService, LocalStrategy, CryptoService, JwtStrategy,
    AuthService, AuthQueryRepository
  ]
})
export class UserAccountsModule { }
