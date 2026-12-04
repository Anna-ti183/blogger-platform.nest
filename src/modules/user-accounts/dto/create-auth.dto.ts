//DTO для AuthService

export class CreateAuthRegistrationDto {
  login: string;
  email: string;
  password: string;
}

export class CreateAuthRegistrationConfirmationDto {
  code: string
}

export class CreateAuthLoginDto {
  loginOrEmail: string;
  password: string;
}

export class CreateAuthRegistrationEmailConfirmationDto {
  email: string
}

export class CreateAuthPasswordRecoveryDto {
  email: string
}

export class CreateAuthNewPasswordDto {
  newPassword: string;
  recoveryCode: string
}


