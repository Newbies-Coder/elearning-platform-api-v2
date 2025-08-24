import { createZodDto } from 'nestjs-zod'
import {
  CreateUserViolationBodySchema,
  CreateUserViolationResSchema,
  GetUsersResSchema,
  LockUserBodySchema,
  UserIdParamSchema,
  UserLockResSchema,
} from '../users.model'

export class GetAllUsersResponseDTO extends createZodDto(GetUsersResSchema) {}
export class LockUserBodyDTO extends createZodDto(LockUserBodySchema) {}
export class UserIdParamDTO extends createZodDto(UserIdParamSchema) {}
export class UserLockResDTO extends createZodDto(UserLockResSchema) {}
export class CreateUserViolationBodyDTO extends createZodDto(CreateUserViolationBodySchema) {}
export class CreateUserViolationResDTO extends createZodDto(CreateUserViolationResSchema) {}
