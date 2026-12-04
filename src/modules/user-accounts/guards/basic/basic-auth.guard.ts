import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from 'express';
import { DomainExceptionCode } from "../../../../core/exceptions/domain-exception-codes.js";
import { DomainException } from "../../../../core/exceptions/domain-exceptions.js";
import { IS_PUBLIC_KEY } from "../decorators/public-decorator.js";

@Injectable()
export class BasicAuthGuard implements CanActivate {
    //Логин и пароль
    //private - свойства доступны только внутри класса
    //readonly - нельзя переназначить после инициализации
    private readonly validUsername = 'admin';
    private readonly validPassword = 'qwerty';

    //Reflector — специальный инструмент NestJS для чтения метаданных
    //Нужен для маршрутов, публичные или нет 
    constructor(private reflector: Reflector) { }

    //ExecutionContext содержит информацию о текущем запросе, контроллере и методе : вернуть либо true/false
    async canActivate(context: ExecutionContext): Promise<boolean> {
        //switchToHttp() переключает контекст на HTTP-запрос => getRequest<Request>() получает объект запроса Express с типизацией Request
        const request = context.switchToHttp().getRequest<Request>();
        const authHeader = request.headers.authorization;

        // Например, клиент отправляет: Authorization: Basic YWRtaW46cXdlcnR5 => лежит в authHeader

        //https://docs.nestjs.com/security/authentication#enable-authentication-globally // reflection

        //Проверяем, публичный ли маршрут!!!
        //getAllAndOverride() проверяет метаданные  у конкр. метода контроллера, а затем класса контроллера
        //IS_PUBLIC_KEY — ключ, по которому Guard ищет метаданные
        //Eсли маршрут помечен декор.@Public(), то Guard увидит и пропустит запрос
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }

        //Проверяем заголовок Authorization
        if (!authHeader || !authHeader.startsWith('Basic ')) {
            throw new DomainException({
                code: DomainExceptionCode.Unauthorized,
                message: 'unauthorised',
            });
        }

        //Декодируем логин и пароль --- [1] — это закодированные данные
        const base64Credentials = authHeader.split(' ')[1];
        //Buffer.from() декодирует строку из Base64
        const credentials = Buffer.from(base64Credentials, 'base64').toString(
            'utf-8',
        );
        //Разделяем логин и пароль
        const [username, password] = credentials.split(':');

        // логин и пароль совпали = возвращаем true. Если нет — ошибка
        if (username === this.validUsername && password === this.validPassword) {
            return true;
        } else {
            throw new DomainException({
                code: DomainExceptionCode.Unauthorized,
                message: 'unauthorised',
            });
        }
    }
}