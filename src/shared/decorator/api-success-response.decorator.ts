import { applyDecorators, Type } from "@nestjs/common"
import { HttpStatusCode, ResponseMessage } from "../swagger/swagger.interface"
import { ApiExtraModels, ApiResponse, ApiResponseOptions, getSchemaPath } from "@nestjs/swagger"

export function ApiSuccessResponse<TModel extends Type<unknown>>(
  statusCode: HttpStatusCode,
  responseMessage: ResponseMessage,
  model?: TModel,
  isArray?: boolean,
) {
  const baseProps: Record<string, any> = {
    statusCode: {
      type: 'number',
      example: responseMessage.statusCode,
      description: 'Response status code',
    },
    message: {
      type: 'string',
      example: responseMessage.message,
      description: 'Feedback message',
    },
    dateTime: {
      type: 'string',
      format: 'date-time',
      example: new Date().toISOString(),
      description: 'Reponse time',
    },
  }

  const propsWithData = model
    ? {
        ...baseProps,
        data: isArray
          ? {
              type: 'array',
              items: { $ref: getSchemaPath(model) },
              description: 'Return data model array',
            }
          : {
              // Use allOf so we can attach description with a $ref
              allOf: [{ $ref: getSchemaPath(model) }],
              description: 'Return data model',
            },
      }
    : baseProps

  const responseOptions: ApiResponseOptions = {
    status: statusCode,
    description: responseMessage.description || responseMessage.message,
    schema: {
      type: 'object',
      properties: propsWithData,
      required: ['statusCode', 'message', 'dateTime', ...(model ? ['data'] : [])],
    },
  }

  // Register the referenced model so Swagger can resolve the $ref
  return model
    ? applyDecorators(ApiExtraModels(model), ApiResponse(responseOptions))
    : applyDecorators(ApiResponse(responseOptions))
}