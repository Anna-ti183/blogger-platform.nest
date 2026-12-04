import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from "@nestjs/common";
import { CreateAuthNewPasswordInputDto, CreateAuthPasswordRecoveryInputDto, CreateAuthRegistrationConfirmationInputDto, CreateAuthRegistrationEmailResendingInputDto, CreateAuthRegistrationInputDto } from "./input-dto.ts/auth-input.dto.js";
import { AuthService } from "../application/auth-service.js";
import { LocalAuthGuard } from "../guards/local/local-auth.guard.js";
import { ApiBearerAuth, ApiBody } from "@nestjs/swagger";
import { UserContextDto } from "../guards/dto/user-context.dto.js";
import { ExtractUserFromRequest } from "../guards/decorators/param/extract-user-from-request.decorator.js";
import { JwtAuthGuard } from "../guards/bearer/jwt-auth.guard.js";
import { MeViewDto } from "./view-dto/users-view.dto.js";
import { AuthQueryRepository } from "../infrastucture/query/auth-query.repository.js";
import { ThrottlerGuard } from '@nestjs/throttler'

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private authQueryRepository: AuthQueryRepository
    ) { }

    //POST/auth/registration- создаём пользователя и отправляем письмо с кодом подтверждения.
    @Post('registration')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(ThrottlerGuard)
    registration(@Body() body: CreateAuthRegistrationInputDto): Promise<void> {
      return this.authService.createRegistration(body)
    }

    //POST/auth/registration-confirmation - подтверждаем регистрацию по коду из письма.
    @Post('registration-confirmation')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(ThrottlerGuard)
    registrationConfirmation(@Body() body: CreateAuthRegistrationConfirmationInputDto): Promise<void> {
      return this.authService.createRegistrationConfirmation(body)
    }

    //POST/auth/login - авторизуем пользователя и выдаём  JWT accessToken .
    @Post('login')
    @HttpCode(HttpStatus.OK)
    @UseGuards(LocalAuthGuard)
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                loginOrEmail: { type: 'string', example: 'login123' },
                password: { type: 'string', example: 'superpassword' },
            },
        },
    })
    login(@ExtractUserFromRequest() user: UserContextDto): Promise<{ accessToken: string }> {
        return this.authService.createLogin(user.id)
    }

    //GET/auth/me - получаем информацию о текущем пользователе по JWT.
    @ApiBearerAuth()
    @Get('me')
    @UseGuards(JwtAuthGuard)
    me(@ExtractUserFromRequest() user: UserContextDto): Promise<MeViewDto> {
        return this.authQueryRepository.me(user.id);
    }

    //POST/auth/registration-email-resending - повторно отправляем письмо для подтверждения
    @Post('registration-email-resending')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(ThrottlerGuard)
    registrationEmailResending(@Body() body: CreateAuthRegistrationEmailResendingInputDto): Promise<void>{
        return this.authService.createRegistrationEmailResending(body)

    }

    //POST/auth/password-recovery - запрашиваем восстановление пароля
    @Post('password-recovery')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(ThrottlerGuard)
    recoveryPassword(@Body() body: CreateAuthPasswordRecoveryInputDto): Promise<void>{
        return this.authService.createPasswordRecovery(body)
    }

    //POST/auth/new-password - устанавливаем новый пароль.
    @Post('new-password')
    @HttpCode(HttpStatus.NO_CONTENT)
    @UseGuards(ThrottlerGuard)
    newPassword(@Body() body: CreateAuthNewPasswordInputDto): Promise<void> {
        return this.authService.createNewPassword(body)
    }
}