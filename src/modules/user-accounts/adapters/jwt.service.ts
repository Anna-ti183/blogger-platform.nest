import jwt from "jsonwebtoken";
import { SETTINGS } from "../../../settings/config.js";


export class JwtService {
    //AccessToken
    async createAccessToken(userId: string): Promise<string> {
        return jwt.sign({ userId }, SETTINGS.SECRET_KEY, {
            expiresIn: SETTINGS.AC_TIME,
        });
    }

    //RefreshToken
    async createRefreshToken(userId: string, deviceId: string): Promise<string> {
        return jwt.sign({ userId, deviceId }, SETTINGS.SECRET_KEY, { // попадает внутрь JWT
            expiresIn: SETTINGS.RT_TIME,
        });
    }

    // Проверка токена
    async verifyToken(token: string): Promise<{ userId: string, deviceId: string, iat: number, exp: number } | null> {
        try {
            return jwt.verify(token, SETTINGS.SECRET_KEY) as { userId: string, deviceId: string, iat: number, exp: number };
        } catch (error) {
            console.error("Token verify some error");
            return null;
        }
    }
};