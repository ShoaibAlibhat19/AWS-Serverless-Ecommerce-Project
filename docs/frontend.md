# The Black Store — Frontend Implementation

## 1. Overview

The frontend of The Black Store is developed using React.js, Vite and Tailwind CSS.

The application is hosted in a private Amazon S3 bucket and delivered through CloudFront with a custom domain, HTTPS encryption and AWS WAF protection.

All frontend infrastructure is provisioned using modular Terraform.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Amazon S3 | Frontend files and product image storage |
| Amazon CloudFront | Content delivery and API routing |
| AWS Certificate Manager | SSL/TLS certificate |
| AWS WAF | Web application protection |
| Amazon Route 53 | DNS management |
| Amazon Cognito | Customer authentication |
| React.js | Frontend development |
| Vite | Development server and production build |
| Tailwind CSS | Application styling |
| AWS Amplify | Cognito integration |
| React Router | Client-side navigation |
| Terraform | Infrastructure as Code |

---

## 3. Frontend Architecture

```mermaid
flowchart TD
    U[Customer] --> CF[CloudFront]
    U <-->|Authentication| COG[Amazon Cognito]

    R53[Route 53] -. DNS Resolution .-> CF
    WAF[AWS WAF] -. Protection .-> CF
    ACM[ACM] -. HTTPS .-> CF

    CF -->|Static Content| OAC[Origin Access Control]
    OAC --> S3[Private S3 Bucket]

    CF -->|/api/*| API[API Gateway]
    COG -. Token Validation .-> API

    API --> L[Lambda Microservices]
    L --> DB[(DynamoDB)]
```

CloudFront acts as the common entry point for both frontend content and backend API requests.

---

## 4. Amazon S3

Amazon S3 stores the production build of the React application, including HTML, CSS, JavaScript and product images.

### Bucket Configuration

| Configuration | Value |
|---|---|
| Bucket Access | Private |
| Block Public Access | Enabled |
| Versioning | Enabled |
| Encryption | SSE-S3 |
| Static Website Hosting | Disabled |
| CloudFront Access | Origin Access Control |

CloudFront accesses the private bucket using OAC and a restricted S3 bucket policy.

```text
Customer → CloudFront → OAC → Private S3 Bucket
```

**Terraform Module:** `terraform/modules/s3/`

---

## 5. AWS Certificate Manager (ACM)

ACM provides an SSL/TLS certificate for the application's custom domain.

### Configuration

- Public SSL/TLS certificate.
- DNS-based validation using Route 53.
- Certificate provisioned in `us-east-1`.
- Certificate associated with CloudFront.

### Certificate Provisioning Flow

```text
Request ACM Certificate
          ↓
Create DNS Validation Record
          ↓
Certificate Validation
          ↓
Certificate Issued
          ↓
Associate with CloudFront
```

Certificate generation and validation are automated using Terraform.

**Terraform Module:** `terraform/modules/acm/`

---

## 6. AWS WAF

AWS WAF protects the application against common web-based threats.

### Security Rules

| Rule | Purpose |
|---|---|
| AWS Common Rule Set | Protection against common web vulnerabilities |
| Known Bad Inputs Rule Set | Blocks known malicious request patterns |
| SQL Injection Rule Set | Protection against SQL injection |
| Rate-Based Rule | Restricts excessive requests from individual IP addresses |

The Web ACL is associated with the CloudFront distribution.

CloudWatch metrics and sampled requests are enabled.

**Terraform Module:** `terraform/modules/waf/`

---

## 7. Amazon CloudFront

CloudFront delivers frontend content through AWS edge locations and routes backend API requests to API Gateway.

### Origin and Cache Behaviour Configuration

| Path Pattern | Origin | Caching |
|---|---|---|
| Default `*` | Private Amazon S3 | Enabled |
| `/api/*` | Amazon API Gateway | Disabled |

### CloudFront Configuration

- Default root object: `index.html`.
- Origin Access Control enabled.
- HTTP-to-HTTPS redirection for frontend requests.
- HTTPS-only API requests.
- ACM certificate association.
- AWS WAF association.
- IPv6 enabled.

### Origin Access Control (OAC)

OAC allows CloudFront to securely retrieve objects from the private S3 bucket using signed requests.

The S3 bucket policy restricts CloudFront access to the configured distribution.

### CloudFront Function

The frontend sends backend requests using the `/api` prefix. A CloudFront Function removes this prefix before forwarding requests to API Gateway.

```javascript
function handler(event) {
    var request = event.request;
    request.uri = request.uri.substring(4);
    return request;
}
```

### API Request Transformation

```text
/api/products
      ↓
CloudFront Function
      ↓
/products
      ↓
API Gateway Origin Path: /dev
      ↓
/dev/products
```

The API cache is disabled, and the origin request policy forwards the required authentication headers.

This allows the frontend and backend to operate through the same domain.

**Terraform Module:** `terraform/modules/cloudfront/`

---

## 8. Amazon Route 53

Route 53 maps the application's custom domain to CloudFront.

An existing public hosted zone is referenced using a Terraform data source.

```hcl
data "aws_route53_zone" "frontend" {
  name         = var.hosted_zone_name
  private_zone = false
}
```

### DNS Records

| Record | Purpose |
|---|---|
| A Alias | Maps the domain to CloudFront using IPv4 |
| AAAA Alias | Maps the domain to CloudFront using IPv6 |
| CNAME | ACM certificate DNS validation |

The hosted zone and application domain are supplied through Terraform variables, allowing deployment into different AWS environments without changing Terraform source code.

**Terraform Module:** `terraform/modules/route53/`

---

## 9. Modular Terraform Structure

```text
terraform/
├── main.tf
├── provider.tf
├── variables.tf
├── outputs.tf
├── backend.tf
└── modules/
    ├── s3/
    ├── acm/
    ├── waf/
    ├── cloudfront/
    └── route53/
```

Each child module contains:

```text
main.tf
variables.tf
outputs.tf
```

### Module Dependencies

```mermaid
flowchart TD
    S3[S3 Module] --> CF[CloudFront Module]
    ACM[ACM Module] --> CF
    WAF[WAF Module] --> CF
    API[API Gateway Module] --> CF
    CF --> R53[Route 53 Module]
    ZONE[Existing Hosted Zone] --> ACM
    ZONE --> R53
```

Terraform inputs and outputs establish dependencies between AWS resources.

---

## 10. React Application Setup

The frontend application is created using React and Vite.

```bash
mkdir frontend
cd frontend
npm create vite@latest . -- --template react
npm install
```

### Install Dependencies

```bash
npm install tailwindcss @tailwindcss/vite
npm install react-router-dom aws-amplify lucide-react react-hot-toast
```

| Package | Purpose |
|---|---|
| React | Component-based frontend development |
| Vite | Development server and production build |
| Tailwind CSS | Application styling |
| React Router | Application navigation |
| AWS Amplify | Cognito authentication |
| Lucide React | Application icons |
| React Hot Toast | Application notifications |

---

## 11. Frontend Directory Structure

```text
frontend/
├── public/
│   ├── images/
│   └── placeholder.svg
├── src/
│   ├── components/
│   ├── config/
│   ├── context/
│   ├── hooks/
│   ├── services/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

| Directory | Purpose |
|---|---|
| components | Reusable UI components |
| config | AWS and Cognito configuration |
| context | Authentication and shopping cart state |
| hooks | Custom React hooks |
| services | API and authentication functions |
| pages | Application pages |
| public/images | Product images |

---

## 12. Environment Configuration

The frontend uses environment variables to configure Cognito and backend API integration.

### `.env`

```env
VITE_AWS_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=<USER_POOL_ID>
VITE_COGNITO_CLIENT_ID=<CLIENT_ID>
VITE_API_URL=/api
```

The Cognito identifiers are generated during Terraform infrastructure provisioning.

During CI/CD deployment, these values are retrieved dynamically from Terraform outputs.

The `.env` file is excluded from GitHub using `.gitignore`.

AWS credentials and private secrets must never be included in frontend environment variables.

---

## 13. Cognito and Backend Integration

AWS Amplify is used to integrate Amazon Cognito with the React application.

### Authentication Features

- Customer registration.
- Email OTP verification.
- Customer login and logout.
- Password recovery.
- JWT-based API authentication.
- Protected application routes.

### Backend Integration

```text
React Application
        ↓
CloudFront /api/*
        ↓
API Gateway
        ↓
Lambda Microservices
        ↓
DynamoDB
```

API communication is managed through:

```text
src/services/api.js
```

Authentication operations are managed through:

```text
src/services/auth.js
```

Protected API requests include the Cognito ID token in the Authorization header.

---

## 14. Application Features

| Page | Functionality |
|---|---|
| Home | Homepage, featured products and categories |
| Shop | Product catalogue, search, filtering and sorting |
| Product Details | Product information and quantity selection |
| Signup | Customer registration |
| Verify Email | OTP verification |
| Login | Customer authentication |
| Forgot Password | Password recovery |
| Profile | Customer information |
| Cart | Shopping cart and quantity management |
| Checkout | Order submission |
| My Orders | Order history and confirmation status |

React Context API manages authentication and shopping cart state.

React Router uses `HashRouter` to support client-side navigation when hosted on S3 and CloudFront.

---

## 15. Product Catalogue

The application contains 12 black-coloured products across six categories:

- Fashion
- Footwear
- Electronics
- Accessories
- Lifestyle
- Home & Decor

Product information is retrieved dynamically from DynamoDB through the Product Service API.

Product images are stored in S3 and delivered through CloudFront.

---

## 16. Local Development

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Local application URL:

```text
http://localhost:5173
```

The Vite development proxy forwards `/api` requests to the deployed AWS backend through CloudFront.

The proxy target must match the active application domain.

In production, CloudFront handles API routing directly.

---

## 17. Production Build

Generate the production build:

```bash
npm run build
```

Vite transforms the React source code into optimized, deployment-ready files.

### Build Artifact

```text
dist/
├── assets/
├── images/
├── index.html
└── placeholder.svg
```

Only the generated `dist/` directory is required for S3 deployment.

---

## 18. Frontend Deployment

Upload the production build to Amazon S3:

```bash
aws s3 sync dist/ s3://<BUCKET_NAME>/ --region us-east-1
```

Invalidate the CloudFront cache:

```bash
aws cloudfront create-invalidation \
  --distribution-id <DISTRIBUTION_ID> \
  --paths "/*"
```

For Git Bash on Windows, prefix the invalidation command with `MSYS_NO_PATHCONV=1`.

### Deployment Flow

```text
React Source Code
        ↓
npm run build
        ↓
dist/ Directory
        ↓
Amazon S3
        ↓
CloudFront Cache Invalidation
        ↓
Live Website
```

The entire frontend deployment process is automated using the `frontend.yml` GitHub Actions workflow.

For detailed pipeline configuration, refer to [CI/CD Documentation](cicd.md).

---

## 19. Testing and Verification

| Test | Status |
|---|---|
| S3 and CloudFront integration | Passed |
| Custom domain | Passed |
| HTTPS | Passed |
| Product catalogue retrieval | Passed |
| Product image rendering | Passed |
| Customer registration | Passed |
| Email OTP verification | Passed |
| Customer login | Passed |
| Shopping cart | Passed |
| Checkout | Passed |
| Asynchronous order confirmation | Passed |
| Customer order history | Passed |
| Frontend CI/CD deployment | Passed |

---

## 20. Current Limitations

- Payment processing is simulated.
- Password recovery requires additional testing.
- Production-grade inventory and price validation require further development.
- The direct API Gateway endpoint remains accessible independently of CloudFront.

---

## 21. Conclusion

Successfully implemented a serverless e-commerce frontend using React, Amazon S3, CloudFront, Route 53, ACM and AWS WAF.

Modular Terraform manages the infrastructure, Cognito handles customer authentication, and GitHub Actions automates frontend deployment.

The application operates without requiring dedicated frontend servers.

---

**Author: Shoaib Ali Bhat**

Cloud & DevOps Engineering Project