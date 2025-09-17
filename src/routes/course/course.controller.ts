import { Body, Delete, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Get, Query, Put } from '@nestjs/common'
import { Controller } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { CourseService } from './course.service'
import {
  CourseBuilderResDTO,
  CreateCourseDTO,
  CreateCourseResDTO,
  GetCourseResDTO,
  ListCourseQueryDTO,
  ListCourseResDTO,
  UpdateCourseDTO,
  UpdateCourseResDTO,
  UpdateCourseStatusDTO,
  UpdateCourseStatusResDTO,
} from './dto/course.dto'
import { CreateCourseResType, UpdateCourseResType } from './course.model'
import { RequireAdminRole, RequireSellerRole } from 'src/shared/decorator/role.decorator'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'
import { MessageResDTO } from 'src/shared/dto/response.dto'

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  /**
   * API endpoint to create a new course.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Returns HTTP 201 (Created) on success.
   * - The response is serialized using `CreateCourseResDTO`.
   *
   * @param userId - ID of the authenticated user creating the course (injected via `@ActiveUser` decorator)
   * @param body - Course creation payload validated by `CreateCourseDTO`
   * @returns The newly created course data, typed as `CreateCourseResType`
   */

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Post()
  @RequireSellerRole()
  @HttpCode(HttpStatus.CREATED)
  @ZodSerializerDto(CreateCourseResDTO)
  createCourse(@ActiveUser('userId') userId: number, @Body() body: CreateCourseDTO): Promise<CreateCourseResType> {
    return this.courseService.createCourse(userId, body)
  }
  /**
   * API endpoint to update an existing course.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Returns HTTP 200 (OK) on success.
   * - The response is serialized using `UpdateCourseResDTO`.
   *
   * @param id - ID of the course to update (extracted from the URL parameter)
   * @param userId - ID of the authenticated user updating the course (injected via `@ActiveUser` decorator)
   * @param body - Course update payload validated by `UpdateCourseDTO`
   * @returns The updated course data, typed as `UpdateCourseResType`
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Patch(':id')
  @RequireSellerRole()
  @ZodSerializerDto(UpdateCourseResDTO)
  @HttpCode(HttpStatus.OK)
  updateCourse(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
    @Body() body: UpdateCourseDTO,
  ): Promise<UpdateCourseResType> {
    return this.courseService.updateCourse(userId, id, body)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Delete(':id')
  @ZodSerializerDto(MessageResDTO)
  @HttpCode(HttpStatus.OK)
  deleteCourse(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
  ): Promise<{ message: string }> {
    return this.courseService.deleteCourse(userId, id)
  }

  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Patch(':id/restore')
  @ZodSerializerDto(MessageResDTO)
  @HttpCode(HttpStatus.OK)
  restoreCourse(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
  ): Promise<{ message: string }> {
    return this.courseService.restoreCourse(userId, id)
  }

  /**
   * API endpoint to fetch detailed information of a specific course.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Returns detailed metadata of the course (title, description, price, status, etc).
   * - The response is serialized using `GetCourseResDTO`.
   *
   * @param id - ID of the course to fetch (extracted from the URL parameter)
   * @param userId - ID of the authenticated user fetching the course (injected via `@ActiveUser` decorator)
   * @returns The course details
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Get(':id')
  @ZodSerializerDto(GetCourseResDTO)
  @HttpCode(HttpStatus.OK)
  getCourseById(@Param('id', ParseIntPipe) id: number, @ActiveUser('userId') userId: number) {
    return this.courseService.getCourseById(userId, id)
  }

  /**
   * API endpoint to list courses with pagination and optional filters.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Supports query params: skip, take, status, categoryId.
   * - Returns a paginated list of courses.
   * - The response is serialized using `ListCourseResDTO`.
   *
   * @param userId - ID of the authenticated user (injected via `@ActiveUser` decorator)
   * @param query - Query params for filtering and pagination (validated by `ListCourseQueryDTO`)
   * @returns Paginated list of courses
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Get()
  @ZodSerializerDto(ListCourseResDTO)
  @HttpCode(HttpStatus.OK)
  listCourses(@ActiveUser('userId') userId: number, @Query() query: ListCourseQueryDTO) {
    return this.courseService.listCourses(userId, query)
  }

  /**
   * API endpoint to retrieve builder metadata for a course.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to sellers only (`@RequireSellerRole` guard).
   * - Returns basic course info and counts of modules/lessons (not the full content).
   * - The response is serialized using `CourseBuilderResDTO`.
   *
   * @param id - ID of the course to build (extracted from the URL parameter)
   * @param userId - ID of the authenticated user (injected via `@ActiveUser` decorator)
   * @returns Builder metadata including course info, moduleCount, lessonCount
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireSellerRole()
  @Get(':id/builder')
  @ZodSerializerDto(CourseBuilderResDTO)
  @HttpCode(HttpStatus.OK)
  getCourseBuilder(@Param('id', ParseIntPipe) id: number, @ActiveUser('userId') userId: number) {
    return this.courseService.getCourseBuilder(userId, id)
  }

  /**
   * API endpoint to update the status of a course.
   *
   * - Requires user authentication via Bearer token or API Key (OR condition).
   * - Access restricted to admins only (`@RequireAdminRole` guard).
   * - Allows overriding course status manually (e.g., Approved, Rejected).
   * - The response is serialized using `UpdateCourseStatusResDTO`.
   *
   * @param id - ID of the course to update status for (extracted from the URL parameter)
   * @param userId - ID of the authenticated user performing the update (injected via `@ActiveUser` decorator)
   * @param body - Payload containing the new course status (validated by `UpdateCourseStatusDTO`)
   * @returns The updated course's ID, status, and updatedAt timestamp
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @RequireAdminRole()
  @Patch(':id/status')
  @ZodSerializerDto(UpdateCourseStatusResDTO)
  @HttpCode(HttpStatus.OK)
  updateCourseStatus(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser('userId') userId: number,
    @Body() body: UpdateCourseStatusDTO,
  ) {
    return this.courseService.updateCourseStatus(userId, id, body)
  }
}
