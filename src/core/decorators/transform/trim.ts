import { Transform, TransformFnParams } from 'class-transformer';

// Custom decorator (в библиотеке class-transformer по умолчанию нету декоратора trim)
// не забываем установить transform: true в глобальном ValidationPipe
export const Trim = () => {
  return Transform(({ value }: TransformFnParams) => {
    //Если значение является строкой — вызываем .trim(): если нет - возвращаем значение 
    return typeof value === 'string' ? value.trim() : value;
  });
};