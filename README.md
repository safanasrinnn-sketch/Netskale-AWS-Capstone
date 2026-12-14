# Netskale - Intelligent Scheduling Platform

## Project Overview

Netskale is a cloud-based intelligent appointment scheduling platform developed using AWS serverless technologies. It allows customers to register, log in, view available appointment slots, book appointments, and manage their bookings.

The platform also provides an administrative dashboard for managing customer appointments, while AWS services support secure authentication, serverless processing, data storage, notifications, and monitoring.

## Key Features

### Customer Features

- Customer registration and secure login.

- View available appointment slots.

- Book appointments.

- View personal appointments.

- Cancel appointments.

- Receive appointment email notifications.

- Prevent duplicate bookings for the same time slot.

### Admin Features

- Secure administrator login.

- View and manage customer appointments.

- Confirm pending appointments.

- View cancelled appointments.

- Restrict appointment booking to customer accounts.

## AWS Architecture and Services

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Frontend hosting |
| Amazon CloudFront | Content delivery |
| Amazon API Gateway | Backend API endpoints |
| AWS Lambda | Serverless application logic |
| Amazon DynamoDB | Appointment and slot storage |
| Amazon Cognito | User authentication and authorization |
| AWS IAM | Access and permissions management |
| Amazon SNS | Email notifications |
| Amazon CloudWatch | Monitoring, logs and alarms |
| AWS CloudTrail | Account activity auditing |

## Technologies and DevOps Tools

- HTML, CSS and JavaScript

- AWS CLI

- Terraform

- Git and GitHub

- GitHub Actions

- Linux

- Node.js

- REST API

## Infrastructure as Code

Terraform is used to manage the AWS infrastructure.

The project includes:

- Terraform configuration files.

- Remote state storage using Amazon S3.

- State locking.

- Infrastructure formatting and validation.

- Terraform execution plan verification.

## CI/CD Workflow

GitHub Actions automates Terraform checks when changes are pushed to the main branch.

The workflow includes:

1. Repository checkout.

2. AWS authentication using OpenID Connect (OIDC).

3. Terraform formatting check.

4. Terraform initialization.

5. Terraform validation.

6. Terraform plan.

The workflow validates and plans infrastructure changes. It does not automatically apply them.

## Testing and Verification

The following application tests have been completed successfully:

- Customer registration and login.

- Customer appointment booking.

- Customer appointment viewing.

- Customer appointment cancellation.

- Admin login and dashboard access.

- Admin appointment management.

- Appointment confirmation.

- Double-booking prevention.

- Slot release after cancellation.

- SNS email notifications.

- Admin booking restriction.

- Customer access restrictions.

- CloudWatch dashboard and alarm verification.

- Terraform state, formatting, validation and plan checks.

## Project Status

Core application functionality and the planned testing checks have been completed successfully.

Terraform validation passed, and the latest Terraform plan reported no infrastructure changes.

## Live Application

https://dky1duf17k6pc.cloudfront.net

## GitHub Repository

https://github.com/safanasrinnn-sketch/Netskale-AWS-Capstone

## Author

Developed as an AWS Cloud Computing Capstone Project.

## AWS Architecture Diagram

Architecture documentation: docs/architecture.md

