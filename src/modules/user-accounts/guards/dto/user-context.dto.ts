//Это DTO, которое описывает данные пользователя, хранящиеся в request.user.
export class UserContextDto {
  id: string;
}

//Это обобщённый тип TypeScript.
//Он позволяет сделать все свойства переданного типа допускающими значение null
export type Nullable<T> = { [P in keyof T]: T[P] | null };