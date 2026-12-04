//Тут будут храниться dto, которые мы будем использовать для работы с сущностью user

import { IsString } from "class-validator"
import { IsStringWithTrim } from "../../../../core/decorators/validation/is-string-with-trim.js"

export class CreatePostDto {
    @IsStringWithTrim(0, 30)
    title: string

    @IsStringWithTrim(0, 100)
    shortDescription: string

    @IsStringWithTrim(0, 1000)
    content: string

    @IsString()
    blogId: string

    blogName: string
}

export class UpdatePostDto {
    @IsStringWithTrim(0, 30)
    title: string

    @IsStringWithTrim(0, 100)
    shortDescription: string

    @IsStringWithTrim(0, 1000)
    content: string

    @IsString()
    blogId: string

    blogName: string
}
