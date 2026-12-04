import { SetMetadata } from "@nestjs/common";

//Публичный декоратор для авторизации
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);