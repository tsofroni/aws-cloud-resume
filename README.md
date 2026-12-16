# AWS Cloud Resumé Project

## Overview

This project is a personal cloud resumé website built on AWS to demonstrate practical hands-on skills in cloud engineering.

It combines a static frontend hosted in AWS with a serverless backend for a visitor counter. The project was built manually through the AWS Management Console first in order to understand how the services interact before automating parts of the solution.

The goal was not only to get the website working, but also to learn how to troubleshoot real issues involving permissions, caching, deployment and service integration.

## Why Serverless?

This project uses a serverless architecture because:
- traffic is unpredictable and typically low
- there are no long-running workloads
- operational overhead should remain minimal
- costs should scale with actual usage

Serverless services allow this project to run without any server management while still being secure, scalable and production-ready.
For workloads with constant high traffic or long-running processing, a container-based or EC2-based solution would likely be a better fit. 

---

## Project Goals

The main goals of this project were:

- build a personal resumé website on AWS
- understand how AWS services interact in a real project
- implement a serverless visitor counter
- automate frontend deployment using GitHub Actions
- document not only the final solution, but also the problems encountered during implementation

---

## Architecture Overview

### Static Content Flow

Browser -> CloudFront -> S3

### Dynamic Visitor Counter Flow

Browser -> app.js -> API Gateway -> Lambda -> DynamoDB

The frontend is delivered through CloudFront, while the visitor counter is implemented as a serverless backend component.


## Architecture Diagram

The following diagram represents the complete serverless architecture of this project, including edge services, frontend hosting, backend processing and data storage.
![Architecture Diagram](docs/S3_Website_Hosting.png)

## AWS Services Used

### Amazon S3
Used to store the static frontend files:
- index.html
- styles.css
- app.js

### Amazon CloudFront
Used to deliver the website content and cache frontend assets.

### Amazon API Gateway
Used to expose the visitor counter endpoint to the frontend.

### AWS Lambda
Used to increment and return the visitor count.

### Amazon DynamoDB
Used to store the visitor counter in a persistent NoSQL table.

### IAM
Used for access control, Lambda execution roles and GitHub OIDC federation.

### GitHub Actions
Used to automatically deploy frontend changes to AWS.

## Cost Considerations

This project is designed to stay largely within the AWS Free Tier.

Estimated monthly cost with low traffic:
- Amazon S3 & CloudFront: ~ 0€
- AWS Lambda & DynamoDB: ~ 0€
- Amazon API Gateway & CloudWatch: ~ 1-2€
- AWS WAF: ~ 1€

Estimated total cost: ~ 2-3€ per month

Costs increase linearly with usage, which makes this architecture suitable for learning projects and low-traffic production use cases.

## Features implemented
- personal resumé / portfolio frontend
- static website hosting on AWS
- serverless visitor counter (counted once per browser session, so refreshes don't inflate it)
- API integration between frontend and backend
- light/dark theme that follows the visitor's system setting
- content stays readable without JavaScript and respects reduced-motion preferences
- automated frontend deployment through GitHub Actions
- automatic CloudFront invalidation after deployment

## Observability

The serverless backend is monitored using Amazon CloudWatch:
- Lambda execution logs
- Error and duration metrics
- Basic alarms for failed or slow invocations

Even though no servers are managed directly, monitoring is still required to detect issues early and understand system behavior.

## What I learned
This project helped me better understand:
- how S3, CloudFront, Lambda, API Gateway and DynamoDB work together
- why private storage and controlled public delivery matter
- how CloudFront caching can affect deployments
- how to debug Lambda issues using CloudWatch logs
- how to set up GitHub Actions with AWS OIDC instead of long-lived credentials
- how small configuration mistakes can break an otherwise correct architecture


## Repository Structure
```text
aws-cloud-resume/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── favicon.svg
├── docs/
│   ├── architecture-notes.md
│   ├── project-journal.md
│   ├── troubleshooting-log.md
│   └── custom-domain-setup.md
├── .github/
│   └── workflows/
│       └── deploy-frontend.yml
└── README.md
```


## Detailed Documentation
More detailed notes are available here:
- [Architecture Notes](docs/architecture-notes.md)
- [Project Journal](docs/project-journal.md)
- [Troubleshooting Log](docs/troubleshooting-log.md)
- [Custom Domain Setup Guide](docs/custom-domain-setup.md): Route 53 domain, ACM certificate, CloudFront aliases and project subdomains


## Next Steps
The next planned steps for this project are:
- configure the custom domain `theosofroni.com` with Route 53 and an ACM certificate (step-by-step: [Custom Domain Setup Guide](docs/custom-domain-setup.md))
- further refine the architecture
- later recreate the infrastructure using Terraform

## Other Projects
The resume site links to these projects, which build on the same serverless foundations:
- [Serverless ETL Pipeline](https://github.com/tsofroni/serverless-etl-pipeline): S3-triggered Step Functions workflow with validation, transformation, job tracking and failure alerts
- [Serverless Finance Tracker](https://github.com/tsofroni/serverless-finance-tracker): React + Lambda finance app with scheduled spending alerts via EventBridge, SNS and SES
- [Serverless Task App](https://github.com/tsofroni/serverless-task-app): Kanban task board with Cognito authentication and JWT-protected APIs