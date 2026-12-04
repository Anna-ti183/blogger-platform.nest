import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { DomainException, Extension } from '../core/exceptions/domain-exceptions.js';
import { DomainExceptionCode } from '../core/exceptions/domain-exception-codes.js';
import { ObjectIdValidationTransformationPipe } from '../core/pipes/object-id-validation-transformation-pipe.service.js';

//функция использует рекурсию для обхода объекта children при вложенных полях при валидации
//поставьте логи и разберитесь как она работает
//TODO: tests

//Форматирует ошибки валидации в нужный для API вид

export const errorFormatter = ( //Это обычная вспомогательная функция, не Pipe
  errors: ValidationError[], //errors — массив ошибок, которые вернул class-validator
  errorMessage?: any, //errorMessage — необязательный массив, в который будут собираться отформатированные ошибки
): Extension[] => {
  //Если errorMessage передан, используем его. Если нет — создаём пустой массив.
  //Зачем это нужно? Чтобы при рекурсивном вызове не создавать новый массив, а продолжать добавлять ошибки в уже существующий
  const errorsForResponse = errorMessage || [];

  //Проходим по каждой ошибке в массиве
  //Проверка вложенных ошибок
  //Если у ошибки нет собственных constraints, но есть children, значит, нужно спуститься глубже и проверить вложенные поля.
  for (const error of errors) {
    if (!error.constraints && error.children?.length) {
      errorFormatter(error.children, errorsForResponse);
      //Обработка найденных ошибок
      //Если у поля есть constraints, значит, найдены конкретные ошибки валидации.
    } else if (error.constraints) {
      const constrainKeys = Object.keys(error.constraints);//Object.keys() получает названия всех ограничений

      //Для каждой ошибки добавляется объект в итоговый массив
      for (const key of constrainKeys) {
        errorsForResponse.push({
          message: error.constraints[key]
            ? `${error.constraints[key]}; Received value: ${error?.value}`
            : '',
          field: error.property,
        });
      }
    }
  }

  //Возвращаем все собранные ошибки
  return errorsForResponse;
};


export function pipesSetup(app: INestApplication) {
  //Глобальный пайп для валидации и трансформации входящих данных.
  app.useGlobalPipes(
    //подключаются глобальные Pipe:
    new ObjectIdValidationTransformationPipe(),
    new ValidationPipe({
      //class-transformer создает экземпляр dto
      //соответственно применятся значения по-умолчанию
      //и методы классов dto
      transform: true,

      //Удаляет из входящего объекта свойства, для которых не указаны декораторы валидации class-validator.
      whitelist: true,
      
      //Останавливает проверку конкретного свойства после первой найденной ошибки
      stopAtFirstError: true,
     
      //Это функция, которую ValidationPipe вызывает, если входящие данные не прошли валидацию.
      exceptionFactory: (errors) => {
        const formattedErrors = errorFormatter(errors);

        throw new DomainException({
          code: DomainExceptionCode.ValidationError,
          message: 'Validation failed',
          extensions: formattedErrors,
        });
      },
    }),
  );
}