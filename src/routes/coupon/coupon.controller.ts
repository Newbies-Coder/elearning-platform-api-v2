import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { CouponService } from './coupon.service'
import { Auth, IsPublic } from 'src/shared/decorator/auth.decorator'
import { AuthTypes } from 'src/shared/constants/auth.constant'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { ZodSerializerDto } from 'nestjs-zod'
import { CreateCouponResDTO, UpdateCouponResDTO } from './dto/coupon.dto'
import { CreateCouponBodyType, UpdateCouponBodyType } from './coupon.model'
import { parseSkipTake } from 'src/shared/utils/pagination.util'

@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  /**
   * Create a new coupon.
   * - If `code` is provided, it will be validated for uniqueness.
   * - If `code` is not provided, a random 8-character code will be generated.
   * - Requires `discountType`, `discountAmount`, and `expirationDate` as mandatory fields.
   *
   * @param body - Coupon creation payload
   * @param userId - ID of the currently active user (creator)
   * @returns The created coupon object
   */
  @Post()
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(CreateCouponResDTO)
  async create(@Body() body: CreateCouponBodyType, @ActiveUser('userId') userId: number) {
    return this.couponService.createCoupon(body, userId)
  }

  /**
   * Update an existing coupon by ID.
   * - At least one field must be provided in the request body.
   * - Throws an exception if the coupon does not exist or is already deleted.
   *
   * @param id - Coupon ID to update
   * @param body - Coupon update payload
   * @param userId - ID of the currently active user (updater)
   * @returns The updated coupon object
   */
  @Patch(':id')
  @Auth([AuthTypes.BEARER])
  @ZodSerializerDto(UpdateCouponResDTO)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCouponBodyType,
    @ActiveUser('userId') userId: number,
  ) {
    return this.couponService.updateCoupon(id, body, userId)
  }

  /**
   * Soft delete a coupon by ID.
   * - Marks the coupon as deleted and sets `deletedAt`.
   * - Does not permanently remove the record from the database.
   *
   * @param id - Coupon ID to delete
   * @returns A success message or deleted coupon info
   */
  @Delete(':id')
  @Auth([AuthTypes.BEARER])
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.deleteCoupon(id)
  }

  /**
   * Retrieve details of a single coupon by ID.
   * - Throws an exception if the coupon is not found or deleted.
   *
   * @param id - Coupon ID to retrieve
   * @returns The coupon object
   */
  @Get(':id')
  @Auth([AuthTypes.BEARER])
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.findOne(id)
  }

  /**
   * Get a paginated list of coupons.
   * - Supports optional `skip` and `take` query params for pagination.
   * - Returns both the data and pagination metadata.
   *
   * @param userId - ID of the current user (not always required, but may be used for filtering)
   * @param skip - Number of records to skip
   * @param take - Number of records to take
   * @returns Paginated list of coupons
   */
  @Get()
  @Auth([AuthTypes.BEARER])
  async listCoupon(@ActiveUser('userId') userId: number, @Query('skip') skip?: string, @Query('take') take?: string) {
    const { skip: parsedSkip, take: parsedTake } = parseSkipTake(skip, take)
    return this.couponService.listCoupons(parsedSkip, parsedTake)
  }
}
