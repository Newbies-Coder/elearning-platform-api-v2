import { createZodDto } from 'nestjs-zod'
import { CreateCourseSchema, CreateCourseResSchema, UpdateCourseSchema, UpdateCourseResSchema } from '../course.model'

export class CreateCourseDTO extends createZodDto(CreateCourseSchema) {}
export class CreateCourseResDTO extends createZodDto(CreateCourseResSchema) {}
export class UpdateCourseDTO extends createZodDto(UpdateCourseSchema) {}
export class UpdateCourseResDTO extends createZodDto(UpdateCourseResSchema) {}

