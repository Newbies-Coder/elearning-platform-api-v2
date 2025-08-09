import { createZodDto } from "nestjs-zod";
import { CreatePermissionBodySchema, CreatePermissionResSchema } from "../permission.model";

export class CreatePermisionResDTO extends createZodDto(CreatePermissionResSchema){}

export class CreatePermisionBodyDTO extends createZodDto(CreatePermissionBodySchema){}