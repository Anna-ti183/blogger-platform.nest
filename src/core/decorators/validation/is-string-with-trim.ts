// Здесь создаётся собственный декоратор, 
// который объединяет 2 декоратора class-validator и class-transformer в один

import { applyDecorators } from "@nestjs/common";
import { IsString, Length } from "class-validator";
import { Trim } from "../transform/trim.js";

// Объединение декораторов
// https://docs.nestjs.com/custom-decorators#decorator-composition

export const IsStringWithTrim = (minLength: number, maxLength: number) =>
    //applyDecorators() объединяет несколько декораторов в один.
  applyDecorators(
    IsString(), 
    Length(minLength, maxLength), 
    Trim()
);

//т.е используем IsStringWithTrim(3, 10) вместо  IsString(), Length(minLength, maxLength),   Trim()