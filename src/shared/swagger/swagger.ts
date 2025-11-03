import { INestApplication } from '@nestjs/common'
import { SwaggerModule } from '@nestjs/swagger'
import { swaggerConfig } from '../../config/swagger.config'
import expressBasicAuth from 'express-basic-auth'
import { ConfigGroups } from '../config'
import { patchNestJsSwagger } from 'nestjs-zod'

export function setupSwagger(app: INestApplication) {
  const { username, password } = ConfigGroups.swagger
  app.use(
    ['/docs', '/docs-json'],
    expressBasicAuth({
      challenge: true,
      users: { [username]: password },
    }),
  )
  patchNestJsSwagger()
  const document = SwaggerModule.createDocument(app, swaggerConfig)

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
}
