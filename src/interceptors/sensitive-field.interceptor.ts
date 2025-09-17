import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { map, Observable } from 'rxjs'
import { FIELD_POLICY } from 'src/shared/constants/field-policy.constant'

@Injectable()
export class SensitiveFieldInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest()
    const role = req.user?.roleName?.toUpperCase()

    return next.handle().pipe(
      map((data) => {
        if (!role) return data
        const forbidden = FIELD_POLICY[role] ?? []

        if (Array.isArray(data)) {
          return data.map((item) => this.omitFields(item, forbidden))
        }
        return this.omitFields(data, forbidden)
      }),
    )
  }

  private omitFields(obj: any, forbidden: string[]) {
    if (!obj || typeof obj !== 'object') return obj
    return Object.fromEntries(Object.entries(obj).filter(([key]) => !forbidden.includes(key)))
  }
}
