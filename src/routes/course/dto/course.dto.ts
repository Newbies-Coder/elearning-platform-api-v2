import { createZodDto } from 'nestjs-zod'
import { CreateCourseSchema, CreateCourseResSchema } from '../course.model'

export class CreateCourseDTO extends createZodDto(CreateCourseSchema) {}
export class CreateCourseResDTO extends createZodDto(CreateCourseResSchema) {}
