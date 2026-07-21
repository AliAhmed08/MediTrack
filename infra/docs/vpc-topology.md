# VPC & Subnet Topology (Conceptual Blueprint)

This document maps MediTrack's containers/services (as already built in `docker-compose.yml` and `infra/k8s/`) onto a conceptual cloud Virtual Private Cloud (VPC), the way they'd be laid out on AWS/GCP/Azure in production. It's a blueprint for network segmentation, not a deployed resource — no cloud infrastructure is provisioned by this file.

## The core principle

**Nothing that touches patient data should be reachable from the public internet, ever - only the UI and its single routing layer should be.** Everything else earns its network access by being called *from* a more-trusted tier, never by being exposed *to* a less-trusted one.

## Diagram

```mermaid
flowchart TB
    Internet(("Internet<br/>(patients, staff)"))

    subgraph VPC["VPC — 10.0.0.0/16"]
        direction TB

        subgraph PublicSubnet["PUBLIC SUBNET — 10.0.1.0/24"]
            IGW["Internet Gateway"]
            ALB["Load Balancer /<br/>NGINX Ingress Controller<br/>(TLS termination)<br/>SG: allow 443 from 0.0.0.0/0"]
        end

        subgraph WebSubnet["PRIVATE SUBNET — WEB TIER — 10.0.2.0/24"]
            FE["frontend pods<br/>(React SPA, nginx)<br/>SG: allow 80 from ALB-SG only"]
        end

        subgraph AppSubnet["PRIVATE SUBNET — APP TIER — 10.0.3.0/24"]
            BE["backend pods<br/>(patients API)<br/>SG: allow 5000 from ALB-SG + APP-SG"]
            APPT["appointment pods<br/>(appointment microservice)<br/>SG: allow 5001 from ALB-SG + APP-SG"]
        end

        subgraph DataSubnet["PRIVATE SUBNET — DATA TIER — 10.0.4.0/24<br/>(most restricted)"]
            DB[("MongoDB<br/>SG: allow 27017 from APP-SG only")]
        end

        NAT["NAT Gateway<br/>(outbound-only internet:<br/>pulling images, patches)"]
    end

    Internet -->|"HTTPS :443"| IGW
    IGW --> ALB
    ALB -->|"path: /"| FE
    ALB -->|"path: /api"| BE
    ALB -->|"path: /api/appointments"| APPT
    BE <-->|"internal DNS,<br/>no public IP"| APPT
    BE -->|":27017"| DB
    APPT -->|":27017"| DB
    AppSubnet -.->|"outbound only"| NAT
    DataSubnet -.->|"outbound only"| NAT
    NAT --> IGW
```

## Tier-by-tier breakdown

| Tier | Subnet | What lives here | Inbound access | Outbound access |
|---|---|---|---|---|
| **Edge** | Public | Load Balancer / NGINX Ingress Controller | `0.0.0.0/0` on `443` only (TLS-terminated here — see `infra/k8s/ingress.yaml` and `tls-secret.yaml`) | To web + app tiers only |
| **Web** | Private | Frontend pods (`frontend-deployment`) | From the Ingress/LB security group only — **never** directly from the internet | To the app tier (API calls made from the browser, routed back through the Ingress) |
| **App** | Private | Backend pods (`backend-deployment`, patients), Appointment pods (`appointment-deployment`) | From the Ingress/LB security group, and from each other (backend ↔ appointment, over internal DNS — see `PATIENTS_SERVICE_URL`/`APPOINTMENT_SERVICE_URL` in the k8s manifests) | To the data tier only, plus outbound internet via NAT for package installs |
| **Data** | Private, most restricted | MongoDB (`mongo-deployment`) or a VPC-peered MongoDB Atlas cluster | From the app tier's security group **only**, on `27017` | None — the database never initiates outbound connections |

## How this maps to what's already built

The good news: this isn't a redesign — the same public/private split already exists in `infra/k8s/`, just expressed as Kubernetes `Service` types instead of cloud subnets/security groups:

- `frontend-service`, `backend-service`, `appointment-service`, and `mongo-service` are all `ClusterIP` — Kubernetes' own equivalent of "private subnet, no public IP." None of them are `NodePort` or `LoadBalancer`.
- `hospital-ingress` is the **only** resource with a route from outside the cluster — the direct Kubernetes analog of the public subnet's Load Balancer.
- Backend → appointment service calls (`http://appointment-service:5001`) and both services' calls to Mongo (`mongodb://mongo-service:27017`) already happen over Kubernetes' internal DNS, the same mechanism a VPC's private-subnet security groups + internal DNS would provide in a cloud deployment.

Translating this to a real cloud VPC is mostly a matter of swapping abstractions, not re-architecting: Kubernetes `Namespace`/`NetworkPolicy` ↔ VPC subnets/security groups, `ClusterIP` ↔ "no public IP," `Ingress` ↔ Application Load Balancer.

## Why the data tier is separate from the app tier (not just "private")

A single flat "private subnet" for both app and data tiers would mean any compromised backend pod has direct network-level reach to the database's subnet by default. Splitting them means the *database's* security group has exactly one allowed source — the app tier's security group — so even a fully compromised web-facing pod can't be used to pivot into a *different* private subnet than the one it's actually deployed in, without also compromising the app tier's identity first. For a system holding patient medical records, that extra hop is worth the added complexity.

## Explicitly out of scope here

This is a network topology blueprint, not a full production security posture. It doesn't cover (and a real deployment would still need): IAM roles/least-privilege service accounts, encryption-at-rest configuration for the database volume, audit logging, WAF rules on the Load Balancer, or secrets management (e.g. replacing the plain Kubernetes Secret used for the self-signed cert in `tls-secret.yaml` with a proper secrets manager in production).
