
import type { StringValue } from "ms"; //TypeScript-тип, который описывает строки, обозначающие промежуток времени.
import { env } from "process";

//const env = process.env;

export const SETTINGS = {
    EMAIL: process.env.EMAIL as string,
    EMAIL_PASS: process.env.EMAIL_PASS as string,
    SECRET_KEY: env.SECRET_KEY as string,
    AC_TIME: env.AC_TIME as StringValue,
    RT_TIME: env.RT_TIME as StringValue,
}
