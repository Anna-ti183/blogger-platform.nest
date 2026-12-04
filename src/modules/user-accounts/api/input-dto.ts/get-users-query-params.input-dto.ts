//dto для запроса списка юзеров с пагинацией, сортировкой, фильтрами

import { IsEnum, IsOptional, IsString } from "class-validator";
import { BaseQueryParams } from "../../../../core/dto/base.query-params.input-dto.js";
import { UsersSortBy } from "./users-sort-by.js";



//наследуемся от класса BaseQueryParams, где уже есть pageNumber, pageSize и т.п., чтобы не дублировать эти свойства
export class GetUsersQueryParams extends BaseQueryParams {
  @IsEnum(UsersSortBy) //@IsEnum(): проверяет строку на соответствие enum
  sortBy = UsersSortBy.CreatedAt;

  @IsString()
  @IsOptional() //Проверяет, является ли заданное значение пустым (=== null, === undefined), 
  //и если да, то игнорирует все валидаторы свойства.
  searchLoginTerm: string | null = null;

  @IsString()
  @IsOptional()
  searchEmailTerm: string | null = null;
}