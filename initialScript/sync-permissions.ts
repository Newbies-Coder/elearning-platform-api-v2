import 'tsconfig-paths/register'
import { NestFactory } from '@nestjs/core'
import { AppModule } from 'src/app.module'
import { DiscoveryService, MetadataScanner, DiscoveryModule } from '@nestjs/core'
import { PrismaService } from 'src/shared/services/prisma.service'
import { RoleName } from 'src/shared/constants/role.constant'
import { HTTPMethod } from '@prisma/client'
import { Module } from '@nestjs/common'

@Module({
  imports: [AppModule, DiscoveryModule],
  providers: [PrismaService],
})
class ScriptModule {}

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function getPermissionName(method: string, fullPath: string): string {
  const parts = fullPath.split('/').filter(Boolean)
  const resource = capitalize(parts.filter((p) => !p.startsWith(':')).pop() || '')
  const isDetail = parts.some((p) => p.startsWith(':'))

  switch (method) {
    case 'GET':
      return isDetail ? `View ${resource} Detail` : `View ${resource} List`
    case 'POST':
      return `Create ${resource}`
    case 'PATCH':
    case 'PUT':
      return `Update ${resource}`
    case 'DELETE':
      return `Delete ${resource}`
    default:
      return `${method} ${resource}`
  }
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(ScriptModule, { logger: false })
  const prisma = app.get(PrismaService)
  const discovery = app.get(DiscoveryService)
  const metadataScanner = app.get(MetadataScanner)

  // Quét toàn bộ controller
  const controllers = discovery.getControllers()
  const apiPrefix = '/api/v1'
  const permissions: {
    name: string
    method: HTTPMethod
    path: string
    description: string
  }[] = []

  for (const wrapper of controllers) {
    const { instance, metatype } = wrapper
    if (!instance || !metatype) continue

    const basePath: string = Reflect.getMetadata('path', metatype) || ''

    metadataScanner.scanFromPrototype(instance, Object.getPrototypeOf(instance), (methodName) => {
      const methodRef = instance[methodName]
      const routePath: string = Reflect.getMetadata('path', methodRef)
      const requestMethod: number = Reflect.getMetadata('method', methodRef)
      if (routePath && requestMethod !== undefined) {
        const methodStr = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'][requestMethod]
        const fullPath = `${apiPrefix}/${[basePath, routePath].filter(Boolean).join('/')}`.replace(/\/+/g, '/')

        permissions.push({
          name: getPermissionName(methodStr, fullPath),
          method: methodStr as HTTPMethod,
          path: fullPath,
          description: `${methodStr} ${fullPath}`,
        })
      }
    })
  }

  console.log(`🚀 Quét được ${permissions.length} permissions từ routes`)

  // Permissions trong DB
  const permissionsInDb = await prisma.permission.findMany({ where: { deletedAt: null } })

  const permissionMap = new Set(permissionsInDb.map((p) => `${p.method}-${p.path}`))
  const routeMap = new Set(permissions.map((r) => `${r.method}-${r.path}`))

  const toDelete = permissionsInDb.filter((p) => !routeMap.has(`${p.method}-${p.path}`))
  const toAdd = permissions.filter((r) => !permissionMap.has(`${r.method}-${r.path}`))
  const toUpdate = permissions.filter((r) =>
    permissionsInDb.some((p) => p.method === r.method && p.path === r.path && (p.name !== r.name || p.description !== r.description)),
  )

  console.log(`Xoá ${toDelete.length} permissions`)
  console.log(`Thêm ${toAdd.length} permissions`)
  console.log(`Update ${toUpdate.length} permissions`)

  await prisma.$transaction([
    ...(toDelete.length ? [prisma.permission.deleteMany({ where: { id: { in: toDelete.map((p) => p.id) } } })] : []),
    ...(toUpdate.length
      ? toUpdate.map((r) =>
          prisma.permission.updateMany({
            where: { method: r.method, path: r.path },
            data: { name: r.name, description: r.description },
          }),
        )
      : []),
    ...(toAdd.length ? [prisma.permission.createMany({ data: toAdd, skipDuplicates: true })] : []),
  ])

  // Gán role
  const allPermissions = await prisma.permission.findMany({ where: { deletedAt: null } })
  const adminRole = await prisma.role.findFirstOrThrow({ where: { name: RoleName.Admin } })
  const sellerRole = await prisma.role.findFirstOrThrow({ where: { name: RoleName.Seller } })
  const clientRole = await prisma.role.findFirstOrThrow({ where: { name: RoleName.Client } })

  const clientPermissions = allPermissions.filter(
    (p) =>
      p.method === 'GET' &&
      (/(course|category|lesson)/.test(p.path) || /teachers\/.*\/(followers|following)/.test(p.path) || /profile/.test(p.path)),
  )

  const sellerPermissions = allPermissions.filter(
    (p) =>
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(p.method) &&
      /(course|module|lesson|enroll|teachers)/.test(p.path),
  )

  const sellerPlusClient = [...new Set([...sellerPermissions.map((p) => p.id), ...clientPermissions.map((p) => p.id)])]

  await prisma.role.update({
    where: { id: adminRole.id },
    data: { permissions: { set: allPermissions.map((p) => ({ id: p.id })) } },
  })

  await prisma.role.update({
    where: { id: sellerRole.id },
    data: { permissions: { set: sellerPlusClient.map((id) => ({ id })) } },
  })

  await prisma.role.update({
    where: { id: clientRole.id },
    data: { permissions: { set: clientPermissions.map((p) => ({ id: p.id })) } },
  })

  console.log(`Admin được gán ${allPermissions.length} quyền`)
  console.log(`Seller được gán ${sellerPlusClient.length} quyền (bao gồm ${clientPermissions.length} từ client)`)
  console.log(`Client được gán ${clientPermissions.length} quyền`)

  await app.close()
  process.exit(0)
}

bootstrap()
