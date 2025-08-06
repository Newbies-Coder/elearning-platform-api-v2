import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PERMISSIONS_KEY } from '../decorator/permissions.decorator'

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  /**
   * Determines whether the current user has the required permissions to access a route.
   * This method uses the Reflector to retrieve the permissions metadata defined by the
   * `@Permissions()` decorator on the route handler or class.
   * - If no permissions are required, access is granted.
   * - If permissions are required, it checks whether the current user has all the required permissions.
   * - If the user lacks any required permission, a `ForbiddenException` is thrown.
   * @param {ExecutionContext} context - The execution context for the request.
   * @returns {boolean} `true` if access is allowed; otherwise, an exception is thrown.
   * @throws {ForbiddenException} If the user does not have all the required permissions.
   */
  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const user = request.currentUser

    const userPermissions = user?.permissions || []

    const hasPermission = requiredPermissions.every((p) => userPermissions.includes(p))

    if (!hasPermission) {
      throw new ForbiddenException('You do not have permission.')
    }

    return true
  }
}
