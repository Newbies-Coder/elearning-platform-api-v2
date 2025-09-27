import { createZodDto } from 'nestjs-zod'
import {
  CategoryResponseSchema,
  CreateCategoryBodySchema,
  UpdateCategoryBodySchema,
  GetCategoriesResSchema,
} from '../category.model'

export class CreateCategoryDTO extends createZodDto(CreateCategoryBodySchema) {}
export class UpdateCategoryDTO extends createZodDto(UpdateCategoryBodySchema) {}
export class CategoryResDTO extends createZodDto(CategoryResponseSchema) {}
export class GetCategoriesResDTO extends createZodDto(GetCategoriesResSchema) {}
