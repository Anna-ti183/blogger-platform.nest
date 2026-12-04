
import { DomainExceptionCode } from "../domain-exception-codes.js";
import { Extension } from "../domain-exceptions.js";

export type ErrorResponseBody = {
  timestamp: string;
  path: string | null;
  message: string;
  extensions: Extension[];
  code: DomainExceptionCode;
};

export type ErrorsMessagesResponseBody = {
  errorsMessages: {
    message: string;
    field: string;
  }[];
};