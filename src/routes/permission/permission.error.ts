import { UnprocessableEntityException } from "@nestjs/common";

export const PermissionAlreadyExistsException = new UnprocessableEntityException ({
    message: 'Errol.PermisisonAlreadyExists',
    path: 'permission',
})

export const InternalCreatePermissionErrorException = new UnprocessableEntityException({
  message: 'Error.InternalCreatePermissionError',
  path: 'permission',
})