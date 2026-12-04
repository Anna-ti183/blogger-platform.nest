//DTO для CONTROLLER
import { IsString, Matches } from "class-validator";
import { IsStringWithTrim } from "../../../../core/decorators/validation/is-string-with-trim.js";
import { CreateUserDto } from "../../dto/create-user.dto.js";

//POST/auth/registration
export class CreateAuthRegistrationInputDto implements CreateUserDto {
  @IsStringWithTrim(3, 10)
  @Matches(/^[a-zA-Z0-9_-]*$/)
  login: string

  @IsStringWithTrim(6, 20)
  password: string

  @IsString()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string
}

//POST/auth/registration-confirmation
export class CreateAuthRegistrationConfirmationInputDto {
  @IsString()
  code: string
}

//POST/auth/registration-email-resending
export class CreateAuthRegistrationEmailResendingInputDto {
  @IsString()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string
}

//POST/auth/password-recovery
export class CreateAuthPasswordRecoveryInputDto {
  @IsString()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string
}

//POST/auth/new-password
export class CreateAuthNewPasswordInputDto {
  @IsStringWithTrim(6, 20)
  newPassword: string

  @IsString()
  recoveryCode: string
}


