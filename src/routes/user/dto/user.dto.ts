import { createZodDto } from "nestjs-zod";
import { PublicProfileSchema } from "../user.model";

export class PublicProfileResDTO extends createZodDto(PublicProfileSchema) {}