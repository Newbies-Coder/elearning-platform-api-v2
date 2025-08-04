import { CourseStatus } from '@prisma/client'
import { CreateCourseType, UpdateCourseType } from 'src/routes/course/course.model'

/**
 * Builds the Prisma-compatible data for creating a course.
 *
 * @param userId - ID of the user creating the course
 * @param rest - Other fields (excluding categoryId, hashtagIds)
 * @param categoryId - Optional category ID
 * @param hashtagIds - Optional hashtag IDs
 * @returns Prisma-compatible data object
 */
export function buildCourseData(
  userId: number,
  courseData: Omit<CreateCourseType, 'categoryId' | 'hashtagIds'>,
  categoryId?: number,
  hashtagIds: number[] = [],
) {
  const data: any = {
    ...courseData,
    status: CourseStatus.Pending,
    createdBy: {
      connect: { id: userId }, // Link to the creator using relation
    },
  }
  // If categoryId is provided, link the course to the category
  if (categoryId) {
    data.category = {
      connect: { id: categoryId },
    }
  }

  if (hashtagIds.length > 0) {
    data.hashtags = {
      connect: hashtagIds.map((id) => ({ id })), // Must use array of { id }
    }
  }

  return data
}

/**
 * Builds the Prisma-compatible data for updating a course.
 *
 * @param userId - ID of the user updating the course
 * @param rest - Other fields (excluding categoryId, hashtagIds)
 * @param categoryId - Optional category ID
 * @param hashtagIds - Optional hashtag IDs
 * @returns Prisma-compatible data object
 */
export function buildUpdateCourseData(
  userId: number,
  courseData: Omit<UpdateCourseType, 'categoryId' | 'hashtagIds'>,
  categoryId?: number,
  hashtagIds: number[] = [],
) {
  const data: any = {
    ...courseData,
    updatedBy: {
      connect: { id: userId }, // Track who performed the update
    },
    updatedAt: new Date(),
  }
  // If categoryId is provided, re-link the course to the new category
  if (categoryId) {
    data.category = {
      connect: { id: categoryId },
    }
  }
  // If hashtagIds are provided, replace all current hashtags with the new ones
  // Use `set` to overwrite, not `connect` (which would just append)
  if (hashtagIds.length > 0) {
    data.hashtags = {
      set: hashtagIds.map((id) => ({ id })), // `set` replaces all existing relations
    }
  }

  return data
}
