import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserContextDto } from '../../dto/user-context.dto.js';

//Это создание собственного декоратора.
//Его задача — ДОСТАТЬ ПОЛЬЗ-Я ИЗ ОБЪЕКТА HTTP-ЗАПРОСА

//createParamDecorator — функция NestJS, позволяет создавать собствен декораторы для парам методов контроллера.
export const ExtractUserFromRequest = createParamDecorator(

    //data — дополнительные данные, которые можно передать декоратору. В нашем случае они не используются.
    //context — контекст выполнения, из которого можно получить текущий HTTP-запрос.
    (data: unknown, context: ExecutionContext): UserContextDto => {
        
        //Здесь мы говорим NestJS: переключись на HTTP-контекст и достань объект запроса request.
        const request = context.switchToHttp().getRequest();

        //Достаём пользователя
        const user = request.user;

        if (!user) {
            throw new Error('there is no user in the request object!');
        }

        return user;
    },
);