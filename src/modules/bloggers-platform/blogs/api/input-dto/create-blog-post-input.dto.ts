import { IsStringWithTrim } from "../../../../../core/decorators/validation/is-string-with-trim.js";

export class CreateBlogPostInputDto {
  @IsStringWithTrim(0, 30)
  title: string;

  @IsStringWithTrim(0, 100)
  shortDescription: string;

  @IsStringWithTrim(0, 1000)
  content: string;
}