import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { UsersQueryRepository } from "../infrastucture/query/users-query.repository.js";
import { User, type UserModelType } from "../domain/user-entity.js";
import { CreateAuthLoginDto, CreateAuthNewPasswordDto, CreateAuthPasswordRecoveryDto, CreateAuthRegistrationConfirmationDto, CreateAuthRegistrationDto, CreateAuthRegistrationEmailConfirmationDto } from "../dto/create-auth.dto.js";
import { DomainException } from "../../../core/exceptions/domain-exceptions.js";
import { DomainExceptionCode } from "../../../core/exceptions/domain-exception-codes.js";
import { Argon2Service } from "../adapters/argon2-service.js";
import { argon2, randomUUID } from "crypto";
import { UsersRepository } from "../infrastucture/users-repository.js";
import { NodemailerService } from "../adapters/nodemailer.service.js";
import { EmailExamples } from "../adapters/email.service.js";
import { JwtService } from "@nestjs/jwt";
import { UserContextDto } from "../guards/dto/user-context.dto.js";
import { CryptoService } from "./crypto-service.js";


@Injectable()
export class AuthService {
    constructor(
        //инжектирование модели в сервис через DI
        @InjectModel(User.name)
        private UserModel: UserModelType,
        private usersQueryRepository: UsersQueryRepository,
        private argon2Service: Argon2Service,
        private usersRepository: UsersRepository,
        private emailExamples: EmailExamples,
        private nodemailerService: NodemailerService,
        private jwtService: JwtService,
        private cryptoService: CryptoService

    ) { }

    //POST/auth/registration
    async createRegistration(dto: CreateAuthRegistrationDto): Promise<void> {
        //ищем юзера по login или email
        const user = await this.usersQueryRepository.findByLoginOrEmail(
            dto.login,
            dto.email
        );
        //если юзер есть сравниваем его login и email с входным DTO = если одинаковые не регистрируем 
        if (user) {
            if (user.login === dto.login) {
                throw new DomainException({
                    code: DomainExceptionCode.BadRequest,
                    message: `Login already exists: ${user.login}`,
                    extensions: [
                        {
                            message: 'Login already exists',
                            field: 'login',
                        },
                    ],
                });
            };

            if (user.email === dto.email) {
                throw new DomainException({
                    code: DomainExceptionCode.BadRequest,
                    message: `Email already exists: ${user.email}`,
                    extensions: [
                        {
                            message: 'Email already exists',
                            field: 'email',
                        },
                    ],
                });
            }
        }

        //хэшируем пароль
        const passwordHash = await this.argon2Service.generateHash(dto.password);

        //регистрируем юзера
        const newUser = this.UserModel.createInstance({
            login: dto.login,
            email: dto.email,
            passwordHash: passwordHash,
            emailConfirmation: { // доп поля необходимые для подтверждения
                confirmationCode: randomUUID(),
                expirationDate: new Date(Date.now() + 90 * 60 * 1000),
                isConfirmed: false //подтверждение  
            }
        })
        //созраняем юзера в БД
        await this.usersRepository.save(newUser);

        //отправка письма 
        try { // смс оборачиваем в try-catch,  при ошибке(напр. не отправится) приложение не падало
            await this.nodemailerService.sendEmail( //отправить смс на почту юзера с кодом подтверждения
                newUser.email, //кому отправляем
                newUser.emailConfirmation!.confirmationCode, //какой код вставляем в письмо
                this.emailExamples.registrationEmail //какое письмо отправляем
            )
        } catch (e: unknown) {
            console.error('Send email error', e); //залогировать ошибку при отправке сообщения
        }
        return;
    }

    //POST/auth/registration-confirmation 
    async createRegistrationConfirmation(dto: CreateAuthRegistrationConfirmationDto): Promise<void> {
        //ищем юзера по коду
        const user = await this.usersQueryRepository.findByCode(dto.code)

        if (!user) {
            throw new DomainException({
                code: DomainExceptionCode.BadRequest,
                message: 'Incorrect confirmation code',
                extensions: [
                    {
                        message: 'Incorrect confirmation code',
                        field: 'code',
                    },
                ],
            })
        }

        //если код просрочен
        if (user.emailConfirmation)
            if (Date.now() > user.emailConfirmation.expirationDate.getTime()) {
                throw new DomainException({
                    code: DomainExceptionCode.BadRequest,
                    message: 'Confirmation code is expired',
                    extensions: [
                        {
                            message: 'Confirmation code is expired',
                            field: 'code',
                        },
                    ],
                })
            }

        //если код использован
        if (user.emailConfirmation)
            if (user.emailConfirmation.isConfirmed === true) {
                throw new DomainException({
                    code: DomainExceptionCode.BadRequest,
                    message: 'Confirmation code has already been applied',
                    extensions: [
                        {
                            message: 'Confirmation code has already been applied',
                            field: 'code',
                        },
                    ],
                })
            }
        //ставим статус true
        if (user.emailConfirmation) {
            user.emailConfirmation.isConfirmed = true;
        }

        //сохраняем новые данные
        await this.usersRepository.save(user)
    }



    //Вызывается он из LocalStrategy, а если проверка не пройдена, стратегия выбрасывает ошибку 401 Unauthorized
    //проверяет, можно ли авторизовать пользователя по переданным логину/email и паролю
    async validateUser(
        loginOrEmail: string,
        password: string,
    ): Promise<UserContextDto | null> {
        const user = await this.usersQueryRepository.findByLoginOrEmail(loginOrEmail, loginOrEmail);
        if (!user) {
            return null;
        }

        const isPasswordValid = await this.cryptoService.comparePasswords({
            password,
            hash: user.passwordHash,
        });

        if (!isPasswordValid) {
            return null;
        }

        //А зачем возвращать только ID?Потому что дальше этот результат заберёт LocalStrategy и передаст Passport.
        //Passport положит его в request.user, а наш контроллер получит ID пользователя и
        // передаст его в AuthService.login(), чтобы создать JWT.
        return { id: user.id.toString() };
    }

    //POST/auth/login
    async createLogin(userId: string) { //почему userId? потому что мы уже получили id польз-я выше 

        //Создаем новый accessToken - создаём JWT, внутри payload которого находится ID пользователя.
        const accessToken = this.jwtService.sign({ id: userId } as UserContextDto); //sign() — синхронный метод

        return { accessToken }
    }

    //POST/auth/registration-email-resending
    async createRegistrationEmailResending(dto: CreateAuthRegistrationEmailConfirmationDto): Promise<void> {
        const user = await this.usersQueryRepository.findByEmail(dto.email)

        if (!user) {
            throw new DomainException({
                code: DomainExceptionCode.BadRequest,
                message: 'Incorrect email',
                extensions: [
                    {
                        message: 'Email incorrect',
                        field: 'email',
                    },
                ],
            })
        }

        //если польз-ль подтвержен то мы ему повторно код не отправляем
        if (user.emailConfirmation?.isConfirmed === true) {
            throw new DomainException({
                code: DomainExceptionCode.BadRequest,
                message: 'Email is already confirmed',
                extensions: [
                    {
                        message: 'Email is already confirmed',
                        field: 'email',
                    },
                ],
            })
        }

        //создали новый confirmationCode и expirationDate
        const confirmationCode = randomUUID();
        const expirationDate = new Date(Date.now() + 90 * 60 * 1000);

        //обновляем данные
        if (user.emailConfirmation) {
            user.emailConfirmation.confirmationCode = confirmationCode;
            user.emailConfirmation.expirationDate = expirationDate;
        }

        await this.usersRepository.save(user);

        //отправка письма 
        try {
            await this.nodemailerService.sendEmail( //отправить смс на почту юзера с кодом подтверждения
                user.email, //кому отправляем
                confirmationCode, //какой код вставляем в письмо
                this.emailExamples.registrationEmail //какое письмо отправляем
            )
        } catch (e: unknown) {
            console.error('Send email error', e); //залогировать ошибку при отправке сообщения
        }

        return;
    }



    //POST/auth/password-recovery 
    async createPasswordRecovery(dto: CreateAuthPasswordRecoveryDto): Promise<void> {
        const user = await this.usersQueryRepository.findByEmail(dto.email)

        if (!user) return;

        //Новый сгенерированный код и дата истечения его срока  действия 
        const passwordRecoveryCode = randomUUID();
        const expirationPasswordDate = new Date(Date.now() + 10 * 60 * 1000); //текущее время + 10 минут

        //обновляем данные
        user.passwordRecoveryCode = passwordRecoveryCode;
        user.passwordRecoveryExpirationDate = expirationPasswordDate;

        await this.usersRepository.save(user);

        //отправили письмо
        try {
            await this.nodemailerService.sendEmail( //отправка смс на почту юзера с кодом подтверждения
                user.email, //кому отправляем
                passwordRecoveryCode, //какой код вставляем в письмо
                this.emailExamples.passwordRecovery //какое письмо отправляем
            )
        } catch (e: unknown) {
            console.error('Send email error', e); //залогировать ошибку при отправке сообщения
        }

        return;
    }

    //POST/auth/new-password
    async createNewPassword(dto: CreateAuthNewPasswordDto): Promise<void> {
        const user = await this.usersQueryRepository.findByRecoveryCode(dto.recoveryCode)

        if (!user) {
            throw new DomainException({
                code: DomainExceptionCode.BadRequest,
                message: 'Incorrect recoveryCode'
            })
        }

        //проверяем дату до которой действителен код
        if (!user.passwordRecoveryExpirationDate || user.passwordRecoveryExpirationDate < new Date()) {
            throw new DomainException({
                code: DomainExceptionCode.BadRequest,
                message: 'Incorrect or expired recoveryCode'
            })
        }

        //создаем новый хэш для пароля 
        const newPasswordHash = await this.argon2Service.generateHash(dto.newPassword)

        //присваиваем новый хеш
        user.passwordHash = newPasswordHash;

        //присваиваем значение undefined чтобы их не могли больше использовать и они ушли из БД
        user.passwordRecoveryCode = undefined;
        user.passwordRecoveryExpirationDate = undefined;

        await this.usersRepository.save(user)
    }
}