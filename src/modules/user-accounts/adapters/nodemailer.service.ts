import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer from "nodemailer";


@Injectable()
export class NodemailerService {
    constructor(private configService: ConfigService) { }
    async sendEmail(
        email: string, //кому отправить
        code: string,  //код подтверждения
        template: (code: string) => string //шаблон письма, который получит этот код
    ): Promise<boolean> {
        let transporter = nodemailer.createTransport({//nodemailer.createTransport - почтовый курьер
            host: 'smtp.mail.ru',
            port: 465,
            secure: true,
            auth: {
                user: this.configService.getOrThrow<string>('EMAIL'),
                pass: this.configService.getOrThrow<string>('EMAIL_PASS')
            },
        });

        let info = await transporter.sendMail({ //sendMail() отправляет письмо
            from: `"Anet 👻" <${this.configService.getOrThrow<string>('EMAIL')}>`, //от кого
            to: email,                     //кому
            subject: 'Your code is here',   //тема
            html: template(code), //содержание
        });

        console.log('EMAIL SENT:', info.messageId);

        return !!info; //true / false
    }


};