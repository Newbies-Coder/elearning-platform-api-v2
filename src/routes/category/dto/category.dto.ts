import { createZodDto } from 'nestjs-zod'
import {
  CategoryPublicSchema,
  CreateCategoryBodySchema,
  GetCategoriesResponseSchema,
  UpdateCategoryBodySchema,
} from '../category.model'

export class CreateCategoryDTO extends createZodDto(CreateCategoryBodySchema) {}
export class UpdateCategoryDTO extends createZodDto(UpdateCategoryBodySchema) {}
export class CategoryResDTO extends createZodDto(CategoryPublicSchema) {}
export class GetCategoriesResDTO extends createZodDto(GetCategoriesResponseSchema) {}
