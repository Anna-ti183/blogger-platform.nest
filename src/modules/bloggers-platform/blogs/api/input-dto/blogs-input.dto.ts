import { Matches } from "class-validator";
import { IsStringWithTrim } from "../../../../../core/decorators/validation/is-string-with-trim.js";
import { CreateBlogDomainDto } from "../../domain/dto/create-blog.domain.dto.js";

export class CreateBlogInputDto implements CreateBlogDomainDto {
  @IsStringWithTrim(0, 15)
  name: string;

  @IsStringWithTrim(0, 500)
  description: string;

  @IsStringWithTrim(0, 100)
  @Matches(/^https:\/\/([a-zA-Z0-9_-]+\.)+[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*\/?$/)
  websiteUrl: string;
}

export class UpdateBlogInputDto {
  @IsStringWithTrim(0, 15)
  name: string;

  @IsStringWithTrim(0, 500)
  description: string;

  @IsStringWithTrim(0, 100)
  @Matches(/^https:\/\/([a-zA-Z0-9_-]+\.)+[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*\/?$/)
  websiteUrl: string;
}
