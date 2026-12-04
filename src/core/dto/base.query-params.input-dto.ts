//базовый класс для query параметров с пагинацией
//значения по-умолчанию применятся автоматически при настройке глобального ValidationPipe в main.ts
import { Type } from "class-transformer";
import { IsEnum, IsInt, Min } from "class-validator";

export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export class BaseQueryParams {
  //для трансформации в number
  @Type(() => Number)
  @IsInt() //Проверяет, является ли значение целым числом.
  @Min(1) //Проверяет, больше ли заданное число или равно заданному числу.
  pageNumber: number = 1;

  @Type(() => Number)
  @IsInt() 
  @Min(1)
  pageSize: number = 10;

  @IsEnum(SortDirection)
  sortDirection: SortDirection = SortDirection.Desc;

  calculateSkip() {
    return (this.pageNumber - 1) * this.pageSize;
  }
}

