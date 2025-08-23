import { createZodDto } from "nestjs-zod";
import { GetUsersResSchema, LockUserBodySchema, UserIdParamSchema, UserLockResSchema } from "../users.model";

export class GetAllUsersResponseDTO extends createZodDto(GetUsersResSchema) {}
export class LockUserBodyDTO extends createZodDto(LockUserBodySchema) {}
export class UserIdParamDTO extends createZodDto(UserIdParamSchema) {}
export class UserLockResDTO extends createZodDto(UserLockResSchema) {}