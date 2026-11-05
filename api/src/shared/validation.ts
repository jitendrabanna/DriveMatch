import { BadRequestException } from '@nestjs/common';

export function requireField(condition: unknown, field: string, message: string): asserts condition {
    if (!condition) throw new BadRequestException({ message, fieldErrors: [{ field, message }] });
}

export function fieldValue<T>(field: string, read: () => T): T {
    try { return read(); }
    catch (error) {
        throw new BadRequestException({ message: (error as Error).message, fieldErrors: [{ field, message: (error as Error).message }] });
    }
}
