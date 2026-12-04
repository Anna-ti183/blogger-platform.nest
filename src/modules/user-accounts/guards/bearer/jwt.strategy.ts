//стратегия, которая отвечает за проверку JWT-токена при запросе к защищённому эндпоинту.

import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { UserContextDto } from "../dto/user-context.dto.js";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), //откуда брать токен
            ignoreExpiration: false, //проверять срок действия токена
    
            //Важно: секрет должен совпадать с тем, который используется при создании JWT в AuthService.login().
            secretOrKey: configService.get<string>('SECRET_KEY')!,  //секретный ключ, с помощью которого проверяется подпись токена.
        });
    }
    //           ||
    //           \/
    // передаёт содержимое токена в функцию validate()
    //функция принимает payload из jwt токена и возвращает то, что впоследствии будет записано в req.user
    async validate(payload: UserContextDto): Promise<UserContextDto> {
        return payload;
    }
}


//JwtStrategy проверяет токен и достаёт из него данные пользователя.
//JwtAuthGuard решает, пропускать запрос дальше или вернуть 401