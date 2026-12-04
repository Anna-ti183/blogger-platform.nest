//защитный механизм для эндпоинтов, доступ к которым разрешён ТОЛЬКО АВТОРИЗИРОВАННЫМ пользователям.

import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { DomainException } from "../../../../core/exceptions/domain-exceptions.js";
import { DomainExceptionCode } from "../../../../core/exceptions/domain-exception-codes.js";

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { //AuthGuard('jwt') — запускает проверку через JwtStrategy
  handleRequest(err: any, user: any) { //получает результат проверки
    if (err || !user) {
      // здесь можно выбросить любую свою ошибку
      throw new DomainException({
        code: DomainExceptionCode.Unauthorized,
        message: 'Unauthorized',
      });
    }
    return user; //передаёт найденного пользователя дальше, в контроллер
  }
}

