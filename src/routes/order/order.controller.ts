import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger'
import { Auth } from 'src/shared/decorator/auth.decorator'
import { ActiveUser } from 'src/shared/decorator/active-user.decorator'
import { AuthTypes, ConditionGuard } from 'src/shared/constants/auth.constant'
import { ZodSerializerDto } from 'nestjs-zod'

import { OrderService } from './order.service'
import { BuyNowDTO, CheckoutCartDTO, MomoIpnDTO, PaymentInitResDTO, MomoReturnDTO } from './dto/order.dto'
import { RESPONSE_MESSAGES } from 'src/shared/constants/swagger.constant'
import { HttpStatusCode } from 'src/shared/swagger/swagger.interface'
import { ApiStandardResponses } from 'src/shared/decorator/api-standard-response'

@ApiTags('Order')
@Controller('orders')
export class OrderController {
  constructor(private readonly service: OrderService) {}

  /**
   * Initialize a buy-now MoMo payment for a single course.
   *
   * - Requires authentication via Bearer token or API Key.
   * - Server computes the amount (no price from frontend).
   * - Returns MoMo `payUrl` and `orderNumber` for redirection.
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Post('buy-now')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Buy now (MoMo)',
    description: 'Create a buy-now order and initialize a MoMo payment session for a single course.',
  })
  @ApiBody({ type: BuyNowDTO })
  @ZodSerializerDto(PaymentInitResDTO)
  @ApiStandardResponses(HttpStatusCode.CREATED, RESPONSE_MESSAGES.ORDER.BUY_NOW, PaymentInitResDTO)
  buyNow(@ActiveUser('userId') userId: number, @Body() body: BuyNowDTO) {
    return this.service.initBuyNow(userId, body)
  }

  /**
   * Initialize a cart checkout MoMo payment using server-side cart data.
   *
   * - Requires authentication via Bearer token or API Key.
   * - Server loads cart from DB and computes totals (not from frontend).
   * - Returns MoMo `payUrl` and `orderNumber` for redirection.
   *
   * NOTE: Body must be JSON `{}` to satisfy DTO (Content-Type: application/json).
   */
  @Auth([AuthTypes.BEARER, AuthTypes.APIKey], { condition: ConditionGuard.OR })
  @Post('cart-checkout')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Checkout cart (MoMo)',
    description: 'Create an order from the user cart and initialize a MoMo payment session.',
  })
  @ApiBody({ type: CheckoutCartDTO })
  @ZodSerializerDto(PaymentInitResDTO)
  @ApiStandardResponses(HttpStatusCode.CREATED, RESPONSE_MESSAGES.ORDER.CART_CHECKOUT, PaymentInitResDTO)
  cartCheckout(@ActiveUser('userId') userId: number, @Body() body: CheckoutCartDTO) {
    return this.service.initCartCheckout(userId, body)
  }

  /**
   * MoMo IPN endpoint (public).
   *
   * - Verifies signature.
   * - Updates order status (Paid/Failed).
   * - Grants course access, writes purchase history, clears cart.
   *
   * Returns: `{ status: 'PAID' | 'FAILED' }`
   */
  @Post('momo/ipn')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'MoMo IPN',
    description: 'Handle MoMo payment notifications (server-to-server).',
  })
  @ApiBody({ type: MomoIpnDTO })
  momoIpn(@Body() payload: MomoIpnDTO) {
    return this.service.handleMomoIpn(payload)
  }

  /**
   * MoMo return (redirect after user action on MoMo page).
   *
   * - Verifies query signature.
   * - Updates order to Processing (resultCode=0), Cancelled (1006), or Failed (others).
   * - DOES NOT grant course; IPN will finalize to Paid.
   *
   * Returns: `{ status: 'Processing' | 'Cancelled' | 'Failed', orderNumber: string }`
   */
  @Get('momo/return')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'MoMo return',
    description:
      'Handle user redirect from MoMo with query params; verify signature and update a temporary order status for UI.',
  })
  momoReturn(@Query() q: MomoReturnDTO) {
    return this.service.handleMomoReturn(q)
  }
}
