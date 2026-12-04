//описывать входящие параметры запроса (такие как body, query, params) в виде классов. 
// Это связано с тем, что во время выполнения NestJS автоматически создает экземпляры этих классов. 
// Это упрощает валидацию и трансформацию данных (например, санитайзинг) с помощью специальных декораторов.

import { IsString, Length, Matches } from "class-validator";
import { CreateUserDto } from "../../dto/create-user.dto.js";
import { IsStringWithTrim } from "../../../../core/decorators/validation/is-string-with-trim.js";



export class CreateUserInputDto implements CreateUserDto {
@IsStringWithTrim(3, 10)
@Matches(/^[a-zA-Z0-9_-]*$/)
  login: string;

  @IsStringWithTrim(6, 20)
  password: string;

  @IsString()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string;
}