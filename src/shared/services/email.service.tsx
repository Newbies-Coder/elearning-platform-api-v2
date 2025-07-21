// import { Injectable } from '@nestjs/common'
// import { Resend } from 'resend'
// import { envConfig } from '../config'
// import OTPEmail from 'emails/otp'
// import * as React from 'react'

// @Injectable()
// export class EmailService {
//   private resend: Resend
//   constructor() {
//     this.resend = new Resend(envConfig.resendApiKey)
//   }

//   sendOTPEmail(payload: { email: string; code: string }) {
//     const subject = 'Your OTP Code'
//     return this.resend.emails.send({
//       from: `Online Movie Platform <onboarding@resend.dev>`,
//       to: 'duongquocnam224400@gmail.com',
//       subject,
//       react: <OTPEmail code={payload.code} title={subject} />,
//     })
//   }
// }
import { Injectable } from '@nestjs/common'
import * as nodemailer from 'nodemailer'
import { envConfig } from '../config'
import { render } from '@react-email/components'
import OTPEmail from 'emails/otp'
import React from 'react'

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: envConfig.emailHost,
      port: envConfig.emailPort,
      secure: true,
      auth: {
        user: envConfig.otpEmail,
        pass: envConfig.otpEmailPassword,
      },
      tls: {
        rejectUnauthorized: false,
      },
    })
  }

  async sendOtpEmail(payload: { email: string; code: string }) {
    const subject = 'Elearning - Xác thực Email'

    const htmlContent = await render(<OTPEmail code={payload.code} title={subject} />)

    const mailOptions = {
      from: {
        name: envConfig.otpEmailName,
        address: envConfig.otpEmail,
      },
      to: payload.email,
      subject,
      html: htmlContent,
    }

    return await this.transporter.sendMail(mailOptions)
  }
}
