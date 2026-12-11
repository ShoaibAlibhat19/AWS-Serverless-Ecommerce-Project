# The Black Store — Backend Implementation

## 1. Project Overview

The Black Store is a cloud-native, serverless e-commerce application designed exclusively for black-coloured products.

The backend is developed using Python and Boto3 and follows a microservices and event-driven architecture. AWS Lambda handles application logic, API Gateway manages REST APIs, and DynamoDB stores application data.

The entire backend infrastructure is provisioned using modular Terraform.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| AWS Lambda | Executes backend microservices |
| Amazon API Gateway | Manages REST APIs |
| Amazon DynamoDB | Stores products, carts and orders |
| AWS IAM | Manages resource permissions |
| Amazon SQS | Queues messages for asynchronous processing |
| Amazon EventBridge | Routes order events |
| Amazon Cognito | User authentication and API authorization |
| Amazon CloudWatch | Monitoring, logging and alarms |
| Amazon SNS | Email alert notifications |
| Terraform | Infrastructure as Code |
| Python | Backend application development |
| Boto3 | AWS SDK for Python |

---

## 3. Backend Architecture

```mermaid
flowchart TD
    U[Customer Application] --> API[Amazon API Gateway]
    U <-->|Authentication and JWT| COG[Amazon Cognito]
    COG -.->|Token Validation| API

    API -->|Products| P[Product Lambda]
    API -->|Cart| C[Cart Lambda]
    API -->|Orders| O[Order Lambda]

    P --> DB1[(Products Table)]
    C --> DB2[(Shopping Cart Table)]
    O --> DB3[(Orders Table)]

    O --> EB[EventBridge]
    EB --> SQS[Orders Queue]
    SQS -->|Order Processing| O
    SQS -->|Repeated Failures| DLQ[Dead Letter Queue]

    P -.-> CW[CloudWatch]
    C -.-> CW
    O -.-> CW
    SQS -.-> CW
    DLQ -.-> CW
    API -.-> CW

    CW --> SNS[Amazon SNS]
    SNS --> EMAIL[Email Alerts]
```

### Architecture Highlights

- Three serverless microservices.
- Dedicated DynamoDB table for each microservice.
- Public APIs for product retrieval.
- Cognito-protected shopping cart and order APIs.
- IAM-protected administrative APIs.
- Asynchronous order processing using EventBridge and SQS.
- Centralized monitoring and alerting.

---

## 4. Backend Directory Structure

```text
AWS-Serverless-Ecommerce-Project/
├── terraform/
│   ├── main.tf
│   ├── provider.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── backend.tf
│   └── modules/
│       ├── dynamodb/
│       ├── iam/
│       ├── lambda/
│       ├── api-gateway/
│       ├── sqs/
│       ├── eventbridge/
│       ├── cognito/
│       └── cloudwatch/
│
├── microservices/
│   ├── product-service/
│   │   └── lambda_function.py
│   ├── cart-service/
│   │   └── lambda_function.py
│   └── order-service/
│       └── lambda_function.py
│
└── data/
    ├── products.json
    └── seed_products.py
```

Each Terraform child module contains three configuration files:

| File | Purpose |
|---|---|
| `main.tf` | Defines AWS resources |
| `variables.tf` | Declares input variables |
| `outputs.tf` | Exports resource information |

The root Terraform module connects individual child modules using input variables and outputs.

---

# Backend Infrastructure Implementation

## 5. Amazon DynamoDB

Amazon DynamoDB is used as the primary database for all three microservices.

Three separate tables are created using on-demand capacity mode (`PAY_PER_REQUEST`).

### Database Configuration

| Table Name | Partition Key | Sort Key |
|---|---|---|
| products | product_id | None |
| shopping_cart | user_id | product_id |
| orders | user_id | order_id |

All primary key attributes use the String data type.

### Products Table

Stores product information, pricing, stock and image locations.

```json
{
    "product_id": "P101",
    "name": "Black Hoodie",
    "category": "Fashion",
    "price": 1499,
    "stock": 50,
    "image_url": "/images/hoodie.jpg"
}
```

### Shopping Cart Table

Stores customer-specific shopping cart information.

```json
{
    "user_id": "cognito-user-id",
    "product_id": "P101",
    "quantity": 2
}
```

### Orders Table

Stores customer orders, purchased products, order amount and processing status.

```json
{
    "user_id": "cognito-user-id",
    "order_id": "generated-order-uuid",
    "items": [
        {
            "product_id": "P101",
            "quantity": 2
        }
    ],
    "total_amount": 2998,
    "order_status": "CONFIRMED",
    "payment_status": "PENDING"
}
```

**Terraform Module:** `terraform/modules/dynamodb/`

---

## 6. AWS IAM

Dedicated IAM execution roles are created for each Lambda microservice.

| IAM Role | Lambda Function |
|---|---|
| product-lambda-role | product-service |
| cart-lambda-role | cart-service |
| order-lambda-role | order-service |

### Permissions

| Microservice | Permissions |
|---|---|
| Product Service | Read, create, update and delete product records |
| Cart Service | Read, add, update and remove cart records |
| Order Service | Manage orders, publish EventBridge events and process SQS messages |
| All Microservices | Write execution logs to CloudWatch |

Custom IAM policies restrict DynamoDB access to the respective table ARNs.

Terraform module outputs are used to dynamically pass resource ARNs between modules.

**Terraform Module:** `terraform/modules/iam/`

---

## 7. AWS Lambda — Microservices

The backend consists of three serverless microservices developed using Python and Boto3.

### Lambda Configuration

| Configuration | Value |
|---|---|
| Runtime | Python 3.12 |
| Deployment Package | ZIP |
| Timeout | 30 seconds |
| Permissions | Dedicated IAM execution roles |
| Logging | Amazon CloudWatch |

Terraform uses the Archive Provider to generate Lambda ZIP packages automatically.

The `source_code_hash` attribute allows Terraform to detect changes in Python source code and update Lambda functions.

### 7.1 Product Service

**Function Name:** `product-service`

**Source Code:** `microservices/product-service/lambda_function.py`

Responsibilities:

- Retrieve all products.
- Retrieve individual products.
- Create new products.
- Update product information.
- Delete products.

```text
API Gateway → Product Lambda → DynamoDB Products Table
```

### 7.2 Shopping Cart Service

**Function Name:** `cart-service`

**Source Code:** `microservices/cart-service/lambda_function.py`

Responsibilities:

- Retrieve customer shopping carts.
- Add products to the cart.
- Update product quantities.
- Remove products from the cart.

```text
API Gateway → Cognito Authorizer → Cart Lambda → DynamoDB
```

Customer identity is obtained from verified Cognito token claims.

### 7.3 Order Service

**Function Name:** `order-service`

**Source Code:** `microservices/order-service/lambda_function.py`

Responsibilities:

- Create customer orders.
- Retrieve order history.
- Retrieve individual orders.
- Publish order events to EventBridge.
- Process SQS messages.
- Update order status.

The Order Lambda supports both API Gateway and SQS-triggered invocations.

**Terraform Module:** `terraform/modules/lambda/`

---

## 8. Amazon API Gateway

Amazon API Gateway provides a single REST API for accessing all three backend microservices.

### API Configuration

| Configuration | Value |
|---|---|
| API Name | ecommerce-api |
| API Type | REST API |
| Endpoint Type | Regional |
| Integration | Lambda Proxy Integration |
| Deployment Stage | dev |
| AWS Region | us-east-1 |

### API Endpoints

| Method | Endpoint | Purpose | Authorization |
|---|---|---|---|
| GET | `/products` | Retrieve all products | Public |
| GET | `/products/{id}` | Retrieve a product | Public |
| POST | `/products` | Create a product | IAM |
| PUT | `/products/{id}` | Update a product | IAM |
| DELETE | `/products/{id}` | Delete a product | IAM |
| GET | `/cart` | Retrieve shopping cart | Cognito |
| POST | `/cart` | Add product to cart | Cognito |
| PUT | `/cart/{id}` | Update quantity | Cognito |
| DELETE | `/cart/{id}` | Remove product | Cognito |
| GET | `/orders` | Retrieve order history | Cognito |
| POST | `/orders` | Place an order | Cognito |
| GET | `/orders/{id}` | Retrieve an order | Cognito |
| PUT | `/orders/{id}` | Update order status | IAM |

A total of **13 REST API methods** are configured.

Lambda resource-based permissions allow API Gateway to invoke the corresponding functions.

**Terraform Module:** `terraform/modules/api-gateway/`

---

## 9. Amazon SQS

Amazon SQS is used to queue order events for asynchronous processing.

### Queue Configuration

| Configuration | Value |
|---|---|
| Main Queue | orders-queue |
| Dead Letter Queue | orders-dlq |
| Queue Type | Standard |
| Visibility Timeout | 180 seconds |
| Maximum Receive Count | 3 |
| Lambda Batch Size | 1 |

### Dead Letter Queue (DLQ)

The Dead Letter Queue stores messages that repeatedly fail to be processed successfully.

```text
Orders Queue
      |
Order Lambda
      |
Processing Failed
      |
Message Retry
      |
Receive Limit Reached
      |
Dead Letter Queue
```

Failed messages can be investigated and reprocessed after resolving the underlying issue.

A Lambda event source mapping connects the orders queue to the Order Service Lambda.

**Terraform Module:** `terraform/modules/sqs/`

---

## 10. Amazon EventBridge

Amazon EventBridge routes order creation events from the Order Service Lambda to the SQS queue.

### EventBridge Configuration

| Configuration | Value |
|---|---|
| Event Bus | ecommerce-event-bus |
| Event Rule | order-placed-rule |
| Event Source | ecommerce.orders |
| Detail Type | OrderPlaced |
| Target | orders-queue |

### Example Event

```json
{
    "source": "ecommerce.orders",
    "detail-type": "OrderPlaced",
    "detail": {
        "user_id": "cognito-user-id",
        "order_id": "generated-order-uuid"
    }
}
```

An EventBridge rule identifies matching events and forwards them to SQS.

An SQS resource policy allows EventBridge to publish messages to the orders queue.

```text
Order Lambda
      |
EventBridge Event Bus
      |
EventBridge Rule
      |
Orders Queue
      |
Order Lambda
```

**Terraform Module:** `terraform/modules/eventbridge/`

---

## 11. Event-Driven Order Processing

The order processing workflow uses Lambda, EventBridge, SQS and DynamoDB to process orders asynchronously.

### Order Processing Flow

```text
Customer Places Order
          |
API Gateway (POST /orders)
          |
Order Service Lambda
          |
Create Order in DynamoDB
Status: PENDING
          |
Publish OrderPlaced Event
          |
Amazon EventBridge
          |
Amazon SQS
          |
Order Lambda (SQS Trigger)
          |
Update DynamoDB
Status: CONFIRMED
```

### Implementation Steps

1. The authenticated customer places an order.
2. API Gateway invokes the Order Lambda.
3. Lambda creates an order in DynamoDB with `PENDING` status.
4. Lambda publishes an `OrderPlaced` event to EventBridge.
5. EventBridge forwards the event to SQS.
6. SQS triggers the Order Lambda.
7. Lambda updates the order status to `CONFIRMED`.
8. The customer retrieves the updated order information.

The initial API request returns:

```text
HTTP 202 Accepted
```

The customer does not need to wait for the entire order processing operation to complete.

### Benefits

- Asynchronous processing.
- Loose coupling between components.
- Message buffering during traffic spikes.
- Automatic message retries.
- Failed-message isolation using DLQ.

Payment processing is simulated. No actual payment transactions are performed.

---

## 12. Amazon Cognito

Amazon Cognito provides managed user authentication and identity management without requiring a separate authentication microservice.

### Cognito Configuration

| Configuration | Value |
|---|---|
| User Pool | ecommerce-user-pool |
| User Pool Client | ecommerce-web-client |
| Registration | Email and Password |
| Verification | Email OTP |
| Login | Email and Password |
| Client Secret | Disabled |
| Authentication Tokens | JWT |

### Authentication Features

- Customer registration.
- Email OTP verification.
- Customer login and logout.
- Password recovery.
- JWT token generation.
- Protected API access.

### Registration Flow

```text
Customer Registration
          |
Amazon Cognito
          |
Email OTP Verification
          |
Account Confirmation
          |
Customer Login
```

### API Authentication Flow

```text
Customer Login
      |
Amazon Cognito
      |
JWT Token
      |
API Request with Authorization Header
      |
API Gateway Cognito Authorizer
      |
Lambda Microservice
      |
Customer-Specific Data
```

API Gateway validates the Cognito ID token before invoking protected Lambda functions.

The Lambda functions extract the authenticated customer's unique identifier from verified token claims.

```python
event["requestContext"]["authorizer"]["claims"]["sub"]
```

This ensures that customer identity is derived from the verified token rather than an arbitrary user ID supplied in the request.

**Terraform Module:** `terraform/modules/cognito/`

---

## 13. Amazon CloudWatch and SNS

Amazon CloudWatch provides centralized monitoring and logging, while Amazon SNS delivers email alerts.

### CloudWatch Log Groups

```text
/aws/lambda/product-service
/aws/lambda/cart-service
/aws/lambda/order-service
```

Log retention is configured for seven days.

### Monitoring Configuration

| Service | Monitored Metrics |
|---|---|
| Lambda | Invocations, errors, duration and throttles |
| API Gateway | Request count and server-side errors |
| SQS | Queue backlog |
| Dead Letter Queue | Failed messages |

### CloudWatch Alarms

| Alarm | Condition |
|---|---|
| Lambda Errors | Lambda invocation failures |
| Lambda Throttling | Throttled Lambda requests |
| API Gateway Errors | HTTP 5XX errors |
| SQS Backlog | Excessive queued messages |
| DLQ Messages | Failed messages available in DLQ |

### CloudWatch Dashboard

```text
The-Black-Store-Monitoring
```

The dashboard provides centralized visibility into backend application performance and errors.

### SNS Configuration

| Configuration | Value |
|---|---|
| Topic Name | the-black-store-alerts |
| Subscription Protocol | Email |
| Integration | CloudWatch Alarms |

### Monitoring and Alerting Flow

```text
AWS Backend Services
          |
Amazon CloudWatch
          |
CloudWatch Alarms
          |
Amazon SNS
          |
Email Notification
```

Email notifications require confirmation of the SNS subscription.

**Terraform Module:** `terraform/modules/cloudwatch/`

---

## 14. Product Database Seeding

The product catalogue contains 12 black-coloured products across multiple categories.

```text
data/
├── products.json
└── seed_products.py
```

| File | Purpose |
|---|---|
| products.json | Contains initial product information |
| seed_products.py | Inserts product records into DynamoDB |

Install Boto3:

```bash
pip install boto3
```

Execute the seeding script from the project root:

```bash
python data/seed_products.py
```

### Seeding Flow

```text
products.json
      |
Python Script
      |
Boto3
      |
DynamoDB Products Table
```

The Product Service retrieves these records dynamically through API Gateway.

Repeated execution of the script can overwrite existing product records.

---

## 15. Backend Testing and Verification

| Test | Status |
|---|---|
| Terraform infrastructure provisioning | Passed |
| DynamoDB table creation | Passed |
| IAM role configuration | Passed |
| Lambda deployment | Passed |
| API Gateway integration | Passed |
| Product catalogue retrieval | Passed |
| Product database seeding | Passed |
| Customer registration | Passed |
| Email OTP verification | Passed |
| Customer login | Passed |
| Cognito-protected API requests | Passed |
| Unauthorized API request rejection | Passed |
| Shopping cart operations | Passed |
| Order creation | Passed |
| EventBridge and SQS integration | Passed |
| Asynchronous order confirmation | Passed |
| Customer order history | Passed |
| CloudWatch monitoring | Configured |
| SNS alerting | Configured |

### Unauthorized API Testing

Protected endpoints reject requests without valid authentication.

```text
HTTP 401 Unauthorized
```

### Order Processing Testing

The order status successfully changes from:

```text
PENDING → CONFIRMED
```

This verifies the integration between Lambda, DynamoDB, EventBridge and SQS.

---

## 16. Backend Security

| Security Layer | Implementation |
|---|---|
| Lambda Permissions | Dedicated IAM execution roles |
| Database Access | Resource-specific IAM policies |
| User Authentication | Amazon Cognito |
| API Authentication | Cognito User Pool Authorizer |
| Administrative APIs | IAM authorization |
| Customer Identity | Verified JWT claims |
| Event Publishing | Restricted EventBridge permissions |
| Queue Access | SQS resource policies |
| Monitoring | CloudWatch logs and alarms |

---

## 17. Current Limitations

The backend is implemented as a functional DevOps demonstration project.

The following features require further development or testing:

- Real payment gateway integration.
- Server-side price validation.
- Inventory and stock management.
- Duplicate-order prevention.
- Reliable event publishing and recovery.
- Complete administrative API testing.
- Cross-customer data isolation testing.
- Password recovery testing.
- Production-grade security hardening.

The direct API Gateway endpoint remains accessible independently of CloudFront.

---

## 18. Conclusion

Successfully implemented a serverless backend using AWS Lambda, API Gateway, DynamoDB, Cognito, IAM, EventBridge and SQS.

CloudWatch and SNS provide centralized monitoring and alerting, while modular Terraform manages the backend infrastructure.

The project demonstrates serverless computing, microservices architecture, REST APIs, event-driven communication, authentication and Infrastructure as Code without requiring dedicated application servers.

---

**Author: Shoaib Ali Bhat**

Cloud & DevOps Engineering Project