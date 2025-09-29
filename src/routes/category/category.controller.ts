import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common'
import { CategoryService } from './category.service'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'
import { CategoryResDTO, CreateCategoryDTO, GetCategoriesResDTO, UpdateCategoryDTO } from './dto/category.dto'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { parseSkipTake } from 'src/shared/utils/pagination.util'

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  /**
   * Create a new category.
   * - Requires a unique `name`.
   * - `description` and `parentCategoryId` are optional.
   * - If `parentCategoryId` is provided, the parent category must exist.
   *
   * @param body - Category creation payload
   * @param userId - ID of the currently active user (creator)
   * @returns The created category object
   */
  @Post()
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(CategoryResDTO)
  async create(@Body() body: CreateCategoryDTO, @ActiveUser('userId') userId: number) {
    return this.categoryService.createCategory(body, userId)
  }

  /**
   * Update an existing category by ID.
   * - At least one field (`name`, `description`, `parentCategoryId`) must be provided.
   * - Throws an exception if the category does not exist or is deleted.
   * - Prevents duplicate `name` across categories.
   *
   * @param id - Category ID to update
   * @param body - Category update payload
   * @param userId - ID of the currently active user (updater)
   * @returns The updated category object
   */
  @Patch(':id')
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(CategoryResDTO)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCategoryDTO,
    @ActiveUser('userId') userId: number,
  ) {
    return this.categoryService.updateCategory(id, body, userId)
  }

  /**
   * Soft delete a category by ID.
   * - Marks the category as deleted and sets `deletedAt`.
   * - Does not permanently remove the record from the database.
   *
   * @param id - Category ID to delete
   * @returns A success message
   */
  @Delete(':id')
  @Auth([AuthTypes.BEARER])
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.deleteCategory(id)
  }

  /**
   * Retrieve details of a single category by ID.
   * - Throws an exception if the category is not found or deleted.
   *
   * @param id - Category ID to retrieve
   * @returns The category object
   */
  @Get(':id')
  @Auth([AuthTypes.BEARER])
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id)
  }

  /**
   * Get a paginated list of categories.
   * - Supports optional `skip` and `take` query params for pagination.
   * - Returns both the data and pagination metadata.
   *
   * @param userId - ID of the current user (may be used for filtering if needed)
   * @param skip - Number of records to skip
   * @param take - Number of records to take
   * @returns Paginated list of categories
   */
  @Get()
  @Auth([AuthTypes.BEARER])
  async listCategories(
    @ActiveUser('userId') userId: number,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const { skip: parsedSkip, take: parsedTake } = parseSkipTake(skip, take)
    return this.categoryService.listCategories(parsedSkip, parsedTake)
  }
}
