# The Black Store — AWS Serverless E-Commerce Project

![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazonwebservices&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Amazon DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=for-the-badge&logo=amazondynamodb&logoColor=white)

## 1. Project Overview

The Black Store is a cloud-native, serverless e-commerce application designed exclusively for black-coloured products.

The project implements a complete e-commerce platform using AWS serverless services, microservices architecture, event-driven order processing, modular Terraform and GitHub Actions CI/CD pipelines.

The backend is developed using Python and Boto3, while the frontend is built using React, Vite and Tailwind CSS.

The entire application operates without requiring EC2 instances, dedicated application servers or database servers.

---

## 2. Project Highlights

- Fully serverless AWS architecture.
- Three independent Lambda microservices.
- Event-driven asynchronous order processing.
- 13 REST API methods with different authorization mechanisms.
- Customer authentication using Amazon Cognito.
- Private S3 hosting with CloudFront Origin Access Control.
- Custom domain with HTTPS and AWS WAF protection.
- Modular Terraform with 13 infrastructure modules.
- Four GitHub Actions deployment workflows.
- Terraform remote state storage and state locking.
- Centralized monitoring and email alerting.
- Environment-specific deployment using GitHub Secrets and Variables.

---

## 3. End-to-End Architecture

```mermaid
flowchart TD
    USER[Customer] --> DNS[Amazon Route 53]
    DNS --> CF[Amazon CloudFront]

    WAF[AWS WAF] -. Web Protection .-> CF
    ACM[AWS Certificate Manager] -. HTTPS .-> CF

    CF -->|Static Content| OAC[Origin Access Control]
    OAC --> S3[Private S3 Bucket - React Frontend]

    USER <-->|Authentication and JWT| COG[Amazon Cognito]

    CF -->|/api/*| API[Amazon API Gateway]
    COG -. Token Validation .-> API

    API -->|/products| P[Product Lambda]
    API -->|/cart| C[Cart Lambda]
    API -->|/orders| O[Order Lambda]

    P --> DB1[(Products)]
    C --> DB2[(Shopping Cart)]
    O --> DB3[(Orders)]

    O --> EB[Amazon EventBridge]
    EB --> SQS[Orders Queue]
    SQS -->|Asynchronous Processing| O
    SQS -->|Repeated Failures| DLQ[Dead Letter Queue]

    P -.-> CW[Amazon CloudWatch]
    C -.-> CW
    O -.-> CW
    API -.-> CW
    SQS -.-> CW
    DLQ -.-> CW

    CW --> SNS[Amazon SNS]
    SNS --> EMAIL[Email Alerts]
```

---

## 4. Technology Stack

### AWS Cloud Services

| AWS Service | Purpose |
|---|---|
| Amazon S3 | Frontend hosting and Terraform remote state |
| Amazon CloudFront | Content delivery and backend API routing |
| Amazon Route 53 | DNS management and custom domain |
| AWS Certificate Manager | SSL/TLS certificate management |
| AWS WAF | Web application protection |
| Amazon API Gateway | REST API management |
| AWS Lambda | Serverless microservices |
| Amazon DynamoDB | Application database |
| Amazon Cognito | User authentication and API authorization |
| Amazon EventBridge | Event-driven communication |
| Amazon SQS | Asynchronous order processing |
| AWS IAM | Resource access and permissions |
| Amazon CloudWatch | Monitoring, logging and alarms |
| Amazon SNS | Email alert notifications |

### Development and DevOps Tools

| Technology | Purpose |
|---|---|
| Terraform | Infrastructure as Code |
| GitHub Actions | CI/CD automation |
| Git and GitHub | Version control |
| Python | Backend development |
| Boto3 | AWS SDK for Python |
| React | Frontend development |
| Vite | Frontend development and production build |
| Tailwind CSS | Application styling |
| AWS Amplify | Cognito authentication integration |
| AWS CLI | AWS resource operations |

---

## 5. Backend Microservices

The backend consists of three serverless microservices, each with a dedicated DynamoDB table and IAM execution role.

| Microservice | Lambda Function | Database |
|---|---|---|
| Product Catalogue | `product-service` | `products` |
| Shopping Cart | `cart-service` | `shopping_cart` |
| Order Processing | `order-service` | `orders` |

### API Authorization

| API Operations | Authorization |
|---|---|
| Product retrieval | Public |
| Product administration | AWS IAM |
| Shopping cart operations | Amazon Cognito |
| Customer order operations | Amazon Cognito |
| Administrative order updates | AWS IAM |

API Gateway integrates with all three Lambda microservices using Lambda Proxy Integration.

---

## 6. Event-Driven Order Processing

The application uses EventBridge and SQS to process customer orders asynchronously.

```mermaid
flowchart TD
    A[Customer Places Order] --> B[API Gateway]
    B --> C[Order Lambda]
    C --> D[Create DynamoDB Order - PENDING]
    D --> E[Publish OrderPlaced Event]
    E --> F[Amazon EventBridge]
    F --> G[Amazon SQS]
    G --> H[Order Lambda - SQS Trigger]
    H --> I[Update Order - CONFIRMED]
    G -->|Repeated Processing Failures| J[Dead Letter Queue]
```

The initial API request returns `HTTP 202 Accepted`, while order confirmation takes place asynchronously.

This architecture provides loose coupling, message buffering, automatic retries and failed-message isolation.

---

## 7. Application Features

### Customer Features

- Product browsing, searching, filtering and sorting.
- Customer registration and email OTP verification.
- Customer login and logout.
- Product details and quantity selection.
- Shopping cart management.
- Order placement.
- Asynchronous order confirmation.
- Customer order history.
- Customer profile management.

The product catalogue contains 12 black-coloured products across multiple categories.

---

## 8. Security Implementation

| Security Component | Implementation |
|---|---|
| HTTPS | AWS Certificate Manager |
| Web Protection | AWS WAF managed rules and rate limiting |
| S3 Security | Private bucket with Block Public Access |
| CloudFront Access | Origin Access Control |
| Customer Authentication | Amazon Cognito |
| API Authorization | Cognito Authorizer and AWS IAM |
| Lambda Permissions | Dedicated IAM execution roles |
| Database Permissions | Resource-specific IAM policies |
| Customer Identity | Verified JWT claims |
| Deployment Credentials | GitHub Secrets |
| Terraform State | Encrypted private S3 bucket |

---

## 9. Infrastructure as Code

The entire application infrastructure is managed using modular Terraform.

```text
terraform/
├── main.tf
├── provider.tf
├── variables.tf
├── outputs.tf
├── backend.tf
└── modules/
    ├── dynamodb/
    ├── iam/
    ├── lambda/
    ├── api-gateway/
    ├── sqs/
    ├── eventbridge/
    ├── cognito/
    ├── s3/
    ├── acm/
    ├── waf/
    ├── cloudfront/
    ├── route53/
    └── cloudwatch/
```

Each child module contains:

- `main.tf`
- `variables.tf`
- `outputs.tf`

Terraform inputs and outputs establish dependencies between AWS resources.

Amazon S3 provides centralized remote state storage with S3-native state locking.

---

## 10. CI/CD Implementation

Four GitHub Actions workflows automate application deployment and infrastructure management.

| Workflow | Responsibility |
|---|---|
| `infrastructure.yml` | Provision and manage AWS infrastructure |
| `backend.yml` | Deploy backend microservice changes |
| `seed-data.yml` | Populate DynamoDB product catalogue |
| `frontend.yml` | Build and deploy React application |

### CI/CD Architecture

```mermaid
flowchart TD
    G[GitHub Repository] --> GA[GitHub Actions]

    GA --> INFRA[Infrastructure Workflow]
    GA --> BACKEND[Backend Workflow]
    GA --> SEED[Product Seeding Workflow]
    GA --> FRONTEND[Frontend Workflow]

    INFRA --> TF[Terraform Plan and Apply]
    BACKEND --> TF
    TF --> AWS[AWS Infrastructure]
    TF <--> STATE[S3 Remote State]

    SEED --> PY[Python and Boto3]
    PY --> DB[(DynamoDB Products)]

    STATE -->|Terraform Outputs| FRONTEND
    FRONTEND --> BUILD[React Production Build]
    BUILD --> S3[Frontend S3 Bucket]
    S3 --> CF[CloudFront]
    CF --> WEB[Live Website]
```

### Initial Deployment Order

```text
Create Remote State S3 Bucket Manually
                  ↓
Configure Terraform Backend
                  ↓
Configure GitHub Secrets and Variables
                  ↓
       infrastructure.yml
                  ↓
          seed-data.yml
                  ↓
           frontend.yml
                  ↓
       Application Verification
```

The backend workflow is used for subsequent microservice updates.

All workflows are manually triggered using `workflow_dispatch`.

For detailed deployment instructions, refer to the [CI/CD Documentation](docs/cicd.md).

---

## 11. Monitoring and Alerting

Amazon CloudWatch provides centralized monitoring for backend services.

### Monitoring Configuration

- Lambda invocation metrics and execution logs.
- Lambda error and throttling alarms.
- API Gateway HTTP 5XX error monitoring.
- SQS queue backlog monitoring.
- Dead Letter Queue monitoring.
- Seven-day Lambda log retention.
- Centralized CloudWatch dashboard.

### Alerting Architecture

```text
AWS Backend Services
          ↓
Amazon CloudWatch
          ↓
CloudWatch Alarms
          ↓
Amazon SNS
          ↓
Email Notifications
```

**CloudWatch Dashboard:** `The-Black-Store-Monitoring`

**SNS Topic:** `the-black-store-alerts`

---

## 12. Repository Structure

```text
AWS-Serverless-Ecommerce-Project/
│
├── .github/
│   └── workflows/
│       ├── infrastructure.yml
│       ├── backend.yml
│       ├── seed-data.yml
│       └── frontend.yml
│
├── terraform/
│   ├── main.tf
│   ├── provider.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── backend.tf
│   └── modules/
│
├── microservices/
│   ├── product-service/
│   ├── cart-service/
│   └── order-service/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── data/
│   ├── products.json
│   └── seed_products.py
│
├── docs/
│   ├── backend.md
│   ├── frontend.md
│   └── cicd.md
│
├── .gitignore
└── README.md
```

---

## 13. Application Screenshots

### Homepage

<!-- Add homepage screenshot here -->

### Product Catalogue

<!-- Add product catalogue screenshot here -->

### Shopping Cart

<!-- Add shopping cart screenshot here -->

### Order Confirmation

<!-- Add order confirmation screenshot here -->

### GitHub Actions Pipelines

<!-- Add successful workflow screenshots here -->

### CloudWatch Dashboard

<!-- Add monitoring dashboard screenshot here -->

---

## 14. Detailed Project Documentation

| Documentation | Description |
|---|---|
| [Backend Implementation](docs/backend.md) | Microservices, databases, REST APIs, authentication, event-driven processing and monitoring |
| [Frontend Implementation](docs/frontend.md) | React application, S3, CloudFront, ACM, WAF, Route 53 and API integration |
| [CI/CD Implementation](docs/cicd.md) | Terraform remote state, GitHub Actions workflows and complete deployment instructions |

---

## 15. Cloud and DevOps Concepts Implemented

- Serverless Computing
- Microservices Architecture
- Event-Driven Architecture
- Infrastructure as Code
- Modular Terraform
- CI/CD Automation
- Remote State Management
- Infrastructure State Locking
- Identity and Access Management
- REST API Management
- Content Delivery Networks
- DNS Management
- HTTPS and Certificate Management
- Application Security
- Asynchronous Message Processing
- Centralized Monitoring and Alerting
- Environment-Specific Configuration
- Secrets Management

---





## 16. Conclusion

The Black Store demonstrates the implementation of an end-to-end cloud-native application using AWS serverless services, modular Terraform and GitHub Actions.

The project combines infrastructure automation, microservices, event-driven communication, authentication, application security and centralized monitoring into a single Cloud and DevOps implementation.

---

## Author

**Shoaib Ali Bhat**

Cloud & DevOps Engineer

**GitHub:** [ShoaibAlibhat19](https://github.com/ShoaibAlibhat19)