import { UnprocessableEntityException } from "@nestjs/common";

export const EmailNotExistsException = new UnprocessableEntityException ({
    message: 'Errol.EmailNotExists',
    path: 'email',
})

export const InvalidOTPException = new UnprocessableEntityException({
    message: 'Error.InvalidOTP',
    path: 'code',
})

export const InvalidOTPExpiredExcepton = new UnprocessableEntityException({
    message: 'Error.InvalidOTPExpired',
    path: 'code',
})

