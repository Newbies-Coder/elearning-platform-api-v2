import { Body, Delete, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post } from '@nestjs/common'
import { Controller } from '@nestjs/common'
import { ZodSerializerDto } from 'nestjs-zod'
import { CourseService } from './course.service'
import { CreateCourseDTO, CreateCourseResDTO, UpdateCourseDTO, UpdateCourseResDTO } from './dto/course.dto'
import { CreateCourseResType, UpdateCourseResType } from './course.model'
import { RequireSellerRole } from 'src/shared/decorator/role.decorator'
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
}
