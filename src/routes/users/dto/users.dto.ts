import { createZodDto } from "nestjs-zod";
import { GetUsersResSchema } from "../users.model";

export class GetAllUsersResponseDTO extends createZodDto(GetUsersResSchema) {}