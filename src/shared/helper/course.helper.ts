import { CourseStatus } from '@prisma/client'
import { CreateCourseType } from 'src/routes/course/course.model'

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
  rest: Omit<CreateCourseType, 'categoryId' | 'hashtagIds'>,
  categoryId?: number,
  hashtagIds: number[] = [],
) {
  return {
    ...rest,
    status: CourseStatus.Pending,
    createdBy: { connect: { id: userId } },
    ...(categoryId && {
      category: { connect: { id: categoryId } },
    }),
    ...(hashtagIds.length > 0 && {
      hashtags: {
        connect: hashtagIds.map((id) => ({ id })),
      },
    }),
  }
}
