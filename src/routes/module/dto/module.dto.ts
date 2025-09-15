import { createZodDto } from 'nestjs-zod'
import {
  CreateModuleSchema,
  CreateModuleResSchema,
  UpdateModuleSchema,
  UpdateModuleResSchema,
  ListModulesResSchema,
  ListModulesQuerySchema,
} from '../module.model'

export class CreateModuleDTO extends createZodDto(CreateModuleSchema) {}
export class CreateModuleResDTO extends createZodDto(CreateModuleResSchema) {}

export class UpdateModuleDTO extends createZodDto(UpdateModuleSchema) {}
export class UpdateModuleResDTO extends createZodDto(UpdateModuleResSchema) {}

export class ListModulesResDTO extends createZodDto(ListModulesResSchema) {}
export class ListModulesQueryDTO extends createZodDto(ListModulesQuerySchema) {}
