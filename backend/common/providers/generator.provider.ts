/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-base-to-string */
/* eslint-disable no-redeclare */
import * as crypto from 'crypto';
import { validate as isValidUUID } from 'uuid';

export class GeneratorProvider {
  static generateUuidToString(uuid: string): string {
    return uuid.replace(/-/g, '');
  }

  static generateStringToUuid(uuid: string): string {
    const dashedId = uuid.replace(
      /(\w{8})(\w{4})(\w{4})(\w{4})(\w{12})/,
      '$1-$2-$3-$4-$5',
    );

    if (isValidUUID(dashedId)) {
      return dashedId;
    }
  }

  static generateSecretKey(size: number, encoding: BufferEncoding): string {
    return crypto.randomBytes(size).toString(encoding);
  }

  static getMySQLIdxKeyFromSqlMessage(message: string): string {
    const messagePart = message.split(/[^\w']+/);

    return messagePart[messagePart.length - 1].replace(/'/g, '');
  }

  private static isObjectPrimitive<T>(T, isArray: boolean): boolean {
    const type = typeof T;

    if (!isArray) {
      return (
        (!Array.isArray(T) && type === 'function') ||
        (!Array.isArray(T) && type === 'object' && Boolean(T))
      );
    }

    return (
      typeof T === 'object' &&
      Array.isArray(T) &&
      T.find(
        (value) => (value % 1 === 0 && typeof value !== 'number') !== undefined,
      )
    );
  }

  private static isDatePrimitive(date: string): boolean {
    if (toString.call(date) === '[object Date]') {
      return true;
    }

    if (typeof date.replace === 'function') {
      date.replace(/^\s+|\s+$/gm, '');
    }

    const dateFormat =
      /(^\d{1,4}[./\\|-]\d{1,2}[./\\|-]\d{1,4})(\s*(?:0?[1-9]:[0-5]|1(?=[0-2])\d:[0-5])\d\s*[ap]m)?$/;

    return dateFormat.test(date);
  }

  private static isInt(value): boolean {
    const regExp = /^-?\d+$/;

    return regExp.test(value);
  }

  private static isFloat(value): boolean {
    const regExp = /[+-]?(\d*\.)?\d+/;

    return regExp.test(value);
  }
}
