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

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465, 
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
    const subject = 'Your OTP Code'
    const htmlContent = `<p>Your verification code is: <strong>${payload.code}</strong></p>`

    const mailOptions = {
      from: {
        name: envConfig.otpEmailName,
        address: envConfig.otpEmail,
      },
      to: payload.email,
      subject,
      html: htmlContent,
    }

    try {
      const info = await this.transporter.sendMail(mailOptions)
      return info
    } catch (error) {
      throw error
    }
  }
}
