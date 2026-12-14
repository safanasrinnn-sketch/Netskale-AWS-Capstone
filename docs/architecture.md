# Netskale AWS Architecture

## System Architecture

```mermaid
flowchart TD
    U[Customer / Admin] --> CF[Amazon CloudFront]
    CF --> S3[Amazon S3 - Frontend Hosting]

    U --> COG[Amazon Cognito - Authentication]
    CF --> API[Amazon API Gateway]

    API --> AUTH[Cognito JWT Authorizer]
    AUTH --> L[AWS Lambda - Appointment API]

    L --> DDB1[(DynamoDB - Appointments)]
    L --> DDB2[(DynamoDB - Appointment Slots)]
    L --> SNS[Amazon SNS - Email Notifications]

    L --> CW[Amazon CloudWatch - Logs and Metrics]
    CW --> ALARM[Lambda Error Alarm]

    CT[AWS CloudTrail - Activity Auditing]

    GH[GitHub Actions - CI/CD] --> OIDC[AWS IAM OIDC Role]
    OIDC --> TF[Terraform - Infrastructure as Code]
    TF --> AWS[AWS Infrastructure]
```
