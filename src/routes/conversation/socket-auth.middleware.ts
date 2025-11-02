import { JwtService } from '@nestjs/jwt'
import { UnauthorizedException } from '@nestjs/common'
import { Socket } from 'socket.io'
import { envConfig } from 'src/shared/config'

export function socketAuth(jwt: JwtService) {
  return (socket: Socket, next) => {
    try {
      const raw = socket.handshake.auth?.token || socket.handshake.headers.authorization
      const token = (raw || '').replace(/^Bearer\s+/i, '')
      if (!token) throw new UnauthorizedException('Missing token')
      const payload: any = jwt.verify(token, {
        secret: envConfig.accessTokenSecret,
      })
      if (!payload?.userId) throw new UnauthorizedException('Invalid token payload')
      socket.data.userId = payload.userId
      next()
    } catch (e) {
      if (e?.name === 'TokenExpiredError') {
        next(new UnauthorizedException('Access token expired'))
      } else {
        next(new UnauthorizedException('Invalid access token'))
      }
    }
  }
}
