# The Black Store — CI/CD Implementation

## 1. Overview

GitHub Actions is used to automate the infrastructure provisioning, backend deployment, product database seeding and frontend deployment of The Black Store.

Terraform manages AWS infrastructure, while Amazon S3 provides remote state storage and state locking.

All four workflows are manually triggered using `workflow_dispatch`.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| GitHub | Source code management |
| GitHub Actions | CI/CD automation |
| Terraform | Infrastructure provisioning |
| Amazon S3 | Remote state storage |
| AWS CLI | AWS resource operations and frontend deployment |
| Python and Boto3 | Product database seeding |
| Node.js and npm | Frontend build |
| CloudFront | Frontend content delivery and cache invalidation |

---

## 3. CI/CD Directory Structure

```text
AWS-Serverless-Ecommerce-Project/
├── .github/
│   └── workflows/
│       ├── infrastructure.yml
│       ├── backend.yml
│       ├── seed-data.yml
│       └── frontend.yml
├── terraform/
│   └── backend.tf
├── microservices/
├── frontend/
├── data/
└── .gitignore
```

---

## 4. CI/CD Architecture

```mermaid
flowchart TD
    G[GitHub Repository] --> GA[GitHub Actions]

    GA --> I[Infrastructure Pipeline]
    GA --> B[Backend Pipeline]
    GA --> S[Product Seeding Pipeline]
    GA --> F[Frontend Pipeline]

    I --> TF[Terraform Plan and Apply]
    B --> TF

    TF --> AWS[AWS Infrastructure]
    TF <--> STATE[S3 Remote State]

    S --> PY[Python and Boto3]
    PY --> DB[(DynamoDB Products)]

    STATE -->|Terraform Outputs| F
    F --> BUILD[React Production Build]
    BUILD --> S3[Frontend S3 Bucket]
    S3 --> CF[CloudFront]
    CF --> WEB[Live Website]
```

---

# Deployment Implementation

## Step 1 — Create S3 Remote State Bucket

Manually create an S3 bucket before executing the infrastructure pipeline.

| Configuration | Value |
|---|---|
| Bucket Name | `blackstore-terraform-state-shoaib` |
| Region | `us-east-1` |
| Versioning | Enabled |
| Block Public Access | Enabled |
| Encryption | SSE-S3 |

### What Happens?

This bucket stores Terraform state remotely, allowing GitHub Actions runners to access and manage the same infrastructure across multiple workflow executions.

There is no need to upload a state file manually.

The remote state bucket is separate from the S3 bucket used for frontend hosting.

---

## Step 2 — Configure Terraform Remote Backend

**File:** `terraform/backend.tf`

```hcl
terraform {
  backend "s3" {
    bucket       = "blackstore-terraform-state-shoaib"
    key          = "application/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

### What Happens?

- Terraform initializes its backend using Amazon S3.
- Infrastructure state is stored remotely.
- State remains available after GitHub Actions runners terminate.
- S3-native state locking prevents conflicting state modifications.

No DynamoDB table is required for state locking in this configuration.

---

## Step 3 — Configure GitHub Secrets and Variables

Navigate to:

**GitHub Repository → Settings → Secrets and variables → Actions**

### Repository Secrets

| Secret | Purpose |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWS authentication |
| `AWS_SECRET_ACCESS_KEY` | AWS authentication |
| `ALERT_EMAIL` | SNS email notifications |

### Repository Variables

| Variable | Value |
|---|---|
| `AWS_REGION` | `us-east-1` |
| `PROJECT_NAME` | `serverless-ecommerce` |
| `ENVIRONMENT` | `dev` |
| `HOSTED_ZONE_NAME` | Existing Route 53 hosted zone |
| `DOMAIN_NAME` | Application custom domain |

Terraform receives these values through environment variables.

```yaml
env:
  TF_VAR_aws_region: ${{ vars.AWS_REGION }}
  TF_VAR_project_name: ${{ vars.PROJECT_NAME }}
  TF_VAR_environment: ${{ vars.ENVIRONMENT }}
  TF_VAR_alert_email: ${{ secrets.ALERT_EMAIL }}
  TF_VAR_hosted_zone_name: ${{ vars.HOSTED_ZONE_NAME }}
  TF_VAR_domain_name: ${{ vars.DOMAIN_NAME }}
```

### What Happens?

GitHub Actions receives AWS credentials and environment-specific configuration without hardcoding sensitive information in the repository.

Terraform automatically recognizes environment variables beginning with `TF_VAR_`.

The hosted zone and custom domain can be changed through GitHub repository variables whenever the AWS sandbox changes.

The current workflows use regular IAM access keys. Temporary STS credentials would additionally require a session token.

---

## Step 4 — Run Infrastructure Pipeline

Navigate to:

**GitHub → Actions → AWS Infrastructure CI/CD → Run workflow**

### What Happens?

- GitHub Actions authenticates with AWS.
- Terraform initializes the remote backend.
- Terraform validates and plans the infrastructure.
- All application AWS resources are provisioned.
- Python microservices are packaged and deployed to Lambda.
- ACM certificates are generated and validated.
- CloudFront and Route 53 are configured.
- Terraform state is stored in S3.

The infrastructure must be successfully provisioned before running the product seeding and frontend workflows.

---

## Step 5 — Run Product Seeding Pipeline

Navigate to:

**GitHub → Actions → Seed Product Data → Run workflow**

### What Happens?

The Python script reads product information from `products.json` and inserts 12 product records into the DynamoDB products table using Boto3.

The product catalogue becomes available through the Product Service API.

---

## Step 6 — Run Frontend Pipeline

Navigate to:

**GitHub → Actions → Frontend CI/CD → Run workflow**

### What Happens?

- AWS resource identifiers are retrieved from Terraform outputs.
- Node.js and frontend dependencies are installed.
- Cognito environment variables are configured dynamically.
- The React production build is generated.
- The `dist/` directory is uploaded to the frontend S3 bucket.
- CloudFront cache is invalidated.
- The website becomes accessible through the custom domain.

---

## Step 7 — Verify the Application

After successful deployment, verify the following:

- Custom domain and HTTPS.
- Product catalogue and images.
- Customer registration and login.
- Email OTP verification.
- Shopping cart operations.
- Checkout and order confirmation.
- Customer order history.

---

# Individual Workflow Implementation

## 5. Infrastructure Workflow

**File:** `.github/workflows/infrastructure.yml`

**Purpose:** Provision and manage the complete AWS application infrastructure.

### Pipeline Stages

| Stage | Purpose |
|---|---|
| Checkout Repository | Downloads project source code |
| Configure AWS Credentials | Authenticates with AWS |
| Setup Terraform | Installs Terraform 1.12.2 |
| Terraform Init | Initializes providers and remote backend |
| Terraform Validate | Validates Terraform configuration |
| Terraform Plan | Generates an infrastructure execution plan |
| Terraform Apply | Creates or updates AWS resources |

### Execution Flow

```text
Terraform Source Code
          ↓
GitHub Actions
          ↓
AWS Authentication
          ↓
terraform init
          ↓
terraform validate
          ↓
terraform plan
          ↓
terraform apply
          ↓
AWS Resources + Remote State
```

### When to Run

- Initial infrastructure deployment.
- Adding new AWS resources.
- Modifying existing infrastructure.
- Updating Terraform configurations.

---

## 6. Backend Workflow

**File:** `.github/workflows/backend.yml`

**Purpose:** Deploy changes made to the Python Lambda microservices.

### Pipeline Stages

```text
Checkout Repository
          ↓
Configure AWS Credentials
          ↓
Setup Terraform
          ↓
terraform init
          ↓
terraform validate
          ↓
terraform plan
          ↓
terraform apply
          ↓
Lambda Updates + Remote State
```

Terraform automatically packages Python source code into ZIP files using the Archive Provider.

The `source_code_hash` attribute allows Terraform to detect changes in Lambda source code and update the corresponding functions.

### When to Run

- Product Service code changes.
- Shopping Cart Service code changes.
- Order Service code changes.

### Infrastructure vs Backend Workflow

Both workflows execute the same Terraform commands and evaluate the entire Terraform configuration.

They are separated according to their intended responsibilities.

The backend workflow is not required during the initial deployment because the infrastructure workflow already creates and deploys all three Lambda functions.

---

## 7. Product Seeding Workflow

**File:** `.github/workflows/seed-data.yml`

**Purpose:** Populate the DynamoDB products table with initial product information.

### Required Files

```text
data/
├── products.json
└── seed_products.py
```

### Pipeline Stages

| Stage | Purpose |
|---|---|
| Checkout Repository | Downloads source code and product data |
| Configure AWS Credentials | Provides AWS access |
| Setup Python | Installs Python 3.12 |
| Install Dependencies | Installs Boto3 |
| Seed Product Data | Executes the Python seeding script |

### Execution Flow

```text
GitHub Actions
        ↓
Python and Boto3
        ↓
seed_products.py
        ↓
Read products.json
        ↓
DynamoDB Products Table
```

### When to Run

- After initial infrastructure provisioning.
- When the product catalogue needs to be populated or updated.

Repeated execution can overwrite existing product records, including stock quantities.

---

## 8. Frontend Workflow

**File:** `.github/workflows/frontend.yml`

**Purpose:** Build and deploy the React frontend application.

### Pipeline Stages

| Stage | Purpose |
|---|---|
| Checkout Repository | Downloads frontend source code |
| Configure AWS Credentials | Authenticates with AWS |
| Setup Terraform | Installs Terraform |
| Terraform Init | Connects to the remote state backend |
| Retrieve Terraform Outputs | Retrieves deployed AWS resource identifiers |
| Setup Node.js | Configures the Node.js environment |
| Install Dependencies | Executes `npm ci` |
| Build Frontend | Executes `npm run build` |
| Deploy to S3 | Uploads production build |
| CloudFront Invalidation | Refreshes cached website content |
| Display Website URL | Displays the application URL |

### Dynamic Terraform Outputs

The workflow retrieves the following values from Terraform remote state:

```text
frontend_bucket_name
cloudfront_distribution_id
cognito_user_pool_id
cognito_client_id
website_url
```

This avoids hardcoding AWS resource identifiers that may change between deployments.

### Execution Flow

```text
React Source Code
          ↓
Retrieve Terraform Outputs
          ↓
Configure Cognito Variables
          ↓
npm ci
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

### When to Run

- Initial frontend deployment.
- React source code changes.
- UI and styling changes.
- Product image or static asset updates.

---

## 9. Concurrency Management

The infrastructure and backend workflows use the same concurrency group.

```yaml
concurrency:
  group: terraform-application
  cancel-in-progress: false
```

This prevents simultaneous infrastructure and backend workflow executions that could conflict while managing the same Terraform state.

The frontend workflow uses a separate concurrency group.

```yaml
concurrency:
  group: frontend-deployment
  cancel-in-progress: false
```

### Concurrency vs State Locking

| Feature | Purpose |
|---|---|
| GitHub Actions Concurrency | Prevents overlapping workflows within the same group |
| Terraform State Locking | Prevents concurrent modifications to Terraform state |

Concurrency does not establish dependencies or guarantee workflow execution order.

---

## 10. Initial Deployment Order

```mermaid
flowchart TD
    A[Create Remote State S3 Bucket Manually] --> B[Configure backend.tf]
    B --> C[Configure GitHub Secrets and Variables]
    C --> D[Run Infrastructure Workflow]
    D --> E[Run Product Seeding Workflow]
    E --> F[Run Frontend Workflow]
    F --> G[Verify Live Application]
```

The backend workflow is intended for subsequent microservice updates.

All workflows are manually triggered and do not automatically trigger one another.

---

## 11. Workflow Execution Reference

| Requirement | Workflow |
|---|---|
| Create application infrastructure | `infrastructure.yml` |
| Modify AWS infrastructure | `infrastructure.yml` |
| Update Python microservices | `backend.yml` |
| Populate or update product data | `seed-data.yml` |
| Deploy or update React website | `frontend.yml` |

---

## 12. Deployment in a New AWS Environment

When deploying the project in a new AWS sandbox:

1. Create the remote state S3 bucket.
2. Verify the bucket name in `backend.tf`.
3. Update AWS credential secrets.
4. Update `HOSTED_ZONE_NAME` and `DOMAIN_NAME`.
5. Run the infrastructure workflow.
6. Run the product seeding workflow.
7. Run the frontend workflow.
8. Verify the live application.

For an existing deployment, retain and reuse its Terraform state rather than initializing an empty state.

---

## 13. Implementation Status

| Component | Status |
|---|---|
| S3 Remote State | Completed |
| S3 State Locking | Configured |
| GitHub Secrets and Variables | Configured |
| Infrastructure Pipeline | Successful |
| Backend Pipeline | Implemented |
| Product Seeding Pipeline | Successful |
| Frontend Pipeline | Successful |
| End-to-End Application Testing | Passed |

Backend deployment with an actual Python source code modification remains untested.

---

## 14. Conclusion

Successfully implemented GitHub Actions CI/CD workflows for AWS infrastructure provisioning, backend deployment, product database seeding and frontend deployment.

Terraform remote state storage, state locking, GitHub Secrets, environment variables and concurrency management provide a consistent and reusable deployment process.

Except for the initial creation of the remote state bucket and configuration of deployment credentials, application deployment is performed through GitHub Actions.

---

**Author: Shoaib Ali Bhat**

Cloud & DevOps Engineering Project