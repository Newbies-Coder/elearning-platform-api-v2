import { InternalServerErrorException } from "@nestjs/common";

export const InternalRetrieveUserErrorException = new InternalServerErrorException({
  message: 'Error.InternalRetrieveUserError',
  path: 'users',
})