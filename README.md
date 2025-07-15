<h1 align="center">🎓 Elearning API Version 2</h1>

<p align="center">
  <img src="https://cdn-icons-png.flaticon.com/512/10180/10180874.png" width="140" alt="E-Learning Logo" />
</p>

<div align="center">

<strong>Build powerful, cost-effective online education platforms</strong><br/>

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-v16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.9+-blue.svg)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-v9+-red.svg)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-blueviolet.svg)](https://www.prisma.io/)

</div>

---

## 🎯 Overview

**Elearning Backend API** is a scalable, modular backend tailored for modern eLearning platforms. Built with a **microservice-friendly architecture** using **NestJS** and **TypeScript**, it supports secure authentication, cloud storage, media delivery, and seamless user-role management.

---

## 🚀 Key Highlights

- **Enterprise-ready architecture** using NestJS & TypeScript
- **JWT + Cognito** authentication with **RBAC** role access
- **Future-ready** with analytics and GraphQL roadmap

---

## 🧰 Technology Stack

### Framework

- **NestJS** – Scalable Node.js framework with strong typing and modular design

### Database & ORM

- **AWS RDS** – Cloud-hosted PostgreSQL/MySQL
- **Prisma** – Modern, type-safe ORM

### Authentication & Authorization

- **JWT** – Stateless, token-based login
- **RBAC** – Role-based access control (Admin, Instructor, Student)

### API Docs & Validation

- **Swagger (OpenAPI)** – Interactive API docs
- **Zod** – Schema-based validation

### Testing

- **Postman** – Manual & automated endpoint testing

---

## 🌟 Features

### Authentication & User Management

- Secure login using JWT
- Google social login integration
- Role-based access control (RBAC)

### Course & Content Management

- APIs for courses, lessons, quizzes, and uploads
- File storage in S3

### Video & Media Hosting

- Optimized streaming via S3 + CloudFront

### Email Notifications

- Account verification, alerts, and reminders via AWS SES

---

## 🗂️ Project Structure

```bash
elearning-api-v2/
├── src/
│   ├── app.module.ts                 # Root AppModule
│   ├── main.ts                       # Entry point
│   ├── config/                       # Config files for .env, AWS, DB
│   │   ├── aws.config.ts
│   │   ├── database.config.ts
│   │   └── jwt.config.ts
│   ├── auth/                         # Auth module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   └── guards/
│   │       └── roles.guard.ts
│   ├── users/                        # User module (Cognito/RBAC)
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── dto/
│   │       └── create-user.dto.ts
│   ├── courses/                      # Course module
│   │   ├── courses.controller.ts
│   │   ├── courses.service.ts
│   │   └── dto/
│   │       └── create-course.dto.ts
│   ├── lessons/                      # Lesson module
│   ├── uploads/                      # File upload to S3
│   │   ├── s3.service.ts
│   │   └── upload.controller.ts
│   ├── mail/                         # Email using AWS SES
│   │   ├── mail.service.ts
│   │   └── templates/
│   │       └── welcome-email.html
│   ├── analytics/                    # (Optional) Progress tracking
│   ├── common/                       # Reusable interfaces, filters, pipes
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── utils/
│   ├── prisma/                       # Prisma ORM setup
│   │   ├── prisma.service.ts
│   │   └── schema.prisma
│   └── docs/                         # Swagger docs setup
│       └── swagger.config.ts
│
├── test/                             # Unit & e2e tests
│   └── auth.e2e-spec.ts
├── .env                              # Environment config
├── .gitignore
├── docker-compose.yml                # Optional: DB container
├── nest-cli.json
├── package.json
├── README.md
└── tsconfig.json
```

---

## ⚙️ Installation Guide

### 📦 1. Clone and Install

```bash
git clone https://github.com/Newbies-Coder/elearning-platform-api-v2.git
cd elearning-api-v2
npm install
```

### 🔐 2. Configure Environment

Create a `.env` file:

```env
PORT=number
DATABASE_URL=your_aws_rds_url
JWT_SECRET=your_secret_key
REGION=us-east-1
ACCESS_KEY_ID=your_access_key
SECRET_ACCESS_KEY=your_secret_key
```

### 🧪 3. Start Development Server

```bash
npm run start:dev
```

---

## 🔍 API Documentation

Once running, access interactive docs at:

```
http://localhost:8080/api/v1
```

Use **Postman** or Swagger UI for quick testing and endpoint exploration.

---

## 🤝 Contributing

We welcome contributions! To get started:

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feat/your-feature
   ```
3. Commit changes:
   ```bash
   git commit -m "feat: add your feature"
   ```
4. Push and open a Pull Request.

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

---

## 👥 Contributors

Built with ❤️ by the **New Bie Coder Team**:

<table align="center">
  <tr>
    <td align="center">
      <a href="https://github.com/qoucname2202">
        <img src="https://avatars.githubusercontent.com/qoucname2202" width="100px;" alt="Dương Quốc Nam"/>
        <br /><sub><b>Dương Quốc Nam</b></sub>
      </a><br />💻 📝
    </td>
    <td align="center">
      <a href="https://github.com/truongquangquoc2011">
        <img src="https://avatars.githubusercontent.com/truongquangquoc2011" width="100px;" alt="Trương Quang Quốc"/>
        <br /><sub><b>Trương Quang Quốc</b></sub>
      </a><br />💻
    </td>
    <td align="center">
      <a href="https://github.com/GiaHuy88693">
        <img src="https://avatars.githubusercontent.com/GiaHuy88693" width="100px;" alt="Huỳnh Lê Gia Huy"/>
        <br /><sub><b>Huỳnh Lê Gia Huy</b></sub>
      </a><br />💻
    </td>
  </tr>
</table>

---

## 📝 License

This project is licensed under the **MIT License**.
See the full [LICENSE](./LICENSE) for usage rights.

---

<div align="center">
  Built with ❤️ by the <b>New Bie Coder Team</b><br />
  <a href="https://github.com/Newbies-Coder/elearning-aws-api.git">⭐ Star us on GitHub!</a>
</div>
