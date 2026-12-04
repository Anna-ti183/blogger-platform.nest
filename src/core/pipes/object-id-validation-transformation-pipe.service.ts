import { ArgumentMetadata, Injectable, PipeTransform } from "@nestjs/common";
import { isValidObjectId, Types } from "mongoose";
import { DomainException } from "../exceptions/domain-exceptions.js";
import { DomainExceptionCode } from "../exceptions/domain-exception-codes.js";

//Эти Pipe нужны для проверки корректности входящих данных, а в первом случае ещё и для преобразования данных в нужный тип.

//Pipe помогают избежать двух проблем:
//Некорректные данные. Если вместо ObjectId пришла строка 123, Pipe выбросит ошибку 400, и запрос не пойдёт дальше.
//Неподходящий тип данных. Если пришла корректная строка ObjectId, ObjectIdValidationTransformationPipe преобразует её в Types.ObjectId.


//Глобальный Pipe
@Injectable()
//1.Проверяет, является ли переданное значение корректным ObjectId. 2.Если корректное — преобразует строку в настоящий объект Types.ObjectId
export class ObjectIdValidationTransformationPipe implements PipeTransform {
    //transform(value, metadata) — метод, который NestJS вызывает автоматически, когда значение проходит через Pipe
    //value — значение, которое пришло в параметр.
    //metadata — информация о параметре, в том числе его тип (metatype)
  transform(value: string, metadata: ArgumentMetadata): any {
    // Проверяем, что тип данных в декораторе — ObjectId
    //Если тип Types.ObjectId, Pipe продолжит проверку, если нет = вернет значение без изменений
    if (metadata.metatype !== Types.ObjectId) {
      return value;
    }

    //isValidObjectId() проверяет, можно ли считать значение корректным MongoDB ObjectId - если нет, ошибка 400
    if (!isValidObjectId(value)) {
      throw new DomainException({
        code: DomainExceptionCode.BadRequest,
        //Если значение корректное, строка преобразуется в объект Types.ObjectId
        message: `Invalid ObjectId: ${value}`,
      });
    }
    return new Types.ObjectId(value); // Преобразуем строку в ObjectId

    // Если тип не ObjectId, возвращаем значение без изменений
  }
}


//Pipe делает только одну вещь — проверяет корректность ObjectId
//Локальный Pipe
@Injectable()
export class ObjectIdValidationPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata): any {
    // Проверяем, что тип данных в декораторе — ObjectId

    if (!isValidObjectId(value)) {
      throw new DomainException({
        code: DomainExceptionCode.BadRequest,
        message: `Invalid ObjectId: ${value}`,
      });
    }

    // Если тип не ObjectId, возвращаем значение без изменений
    return value;
  }
}