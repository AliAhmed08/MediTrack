# Kubernetes Deployment (Minikube)

This folder translates the Dockerized hospital system into a native Kubernetes deployment, run locally with Minikube.

## Files

```
infra/k8s/
├── frontend-deployment.yaml     # React frontend, 2 replicas
├── frontend-service.yaml        # ClusterIP exposing frontend pods
├── backend-deployment.yaml      # Node.js API (patients), 3 replicas
├── backend-service.yaml         # ClusterIP exposing backend pods
├── appointment-deployment.yaml  # Appointment microservice, 2 replicas
├── appointment-service.yaml     # ClusterIP for appointment microservice
├── ingress.yaml                 # NGINX routing: hospital.local path rules
├── tls-secret.yaml              # TLS certificate as a Kubernetes Secret
├── mongo-deployment.yaml        # (supporting) MongoDB Deployment + PVC
└── mongo-service.yaml           # (supporting) ClusterIP for MongoDB
```

`mongo-deployment.yaml` and `mongo-service.yaml` weren't in the original spec, but every other manifest here needs a reachable database, so they're included to make the cluster actually runnable end to end. Everything else matches the requested list exactly.

## 0. Prerequisites

- [Minikube](https://minikube.sigs.k8s.io/docs/start/)
- `kubectl`
- Docker (Minikube's default driver)
- `openssl` (only if you want to regenerate the TLS cert yourself)

Start the cluster:

```bash
minikube start
```

## 1. Enable the Ingress addon

```bash
minikube addons enable ingress
```

This installs the NGINX Ingress Controller inside the cluster (`ingress-nginx` namespace) — it's what `ingress.yaml` targets via `ingressClassName: nginx`. Give it a minute, then confirm its pod is `Running`:

```bash
kubectl get pods -n ingress-nginx
```

## 2. Build the three application images inside Minikube's Docker daemon

Minikube runs its own Docker engine, separate from your host's. Point your shell at it so `docker build` puts images where the cluster can see them (no image registry / `docker push` needed for local dev):

```bash
eval $(minikube docker-env)      # Linux/macOS
# or on Windows PowerShell:
# minikube -p minikube docker-env | Invoke-Expression

docker build -t healthcare-frontend:latest    -f client/Dockerfile.prod    client
docker build -t healthcare-backend:latest     -f server/Dockerfile.prod    server
docker build -t healthcare-appointment:latest -f appointment-service/Dockerfile.prod appointment-service
```

These are separate, production-style Dockerfiles (`Dockerfile.prod`) from the ones used by `docker-compose.yml` — the frontend is compiled with `vite build` and served by nginx instead of the Vite dev server, and the two Node services run `node server.js` directly instead of `nodemon`.

Each Deployment manifest uses `imagePullPolicy: IfNotPresent`, so once built locally like this, the cluster uses these images directly without trying to pull from a registry.

## 3. Write / review `ingress.yaml`

Already done — see `infra/k8s/ingress.yaml`. In short: `host: hospital.local`, `path: /` → `frontend-service`, `path: /api` → `backend-service`. (A third rule, `path: /api/appointments` → `appointment-service`, was added beyond the original two-path spec — see the comment at the top of `ingress.yaml` for why: without it, the appointment microservice would have no way to receive traffic from the browser at all, since it has no public IP of its own.)

## 4. Apply the manifests

```bash
kubectl apply -f infra/k8s/
```

This creates all Deployments, Services, the Secret, and the Ingress in one shot (order doesn't matter — Kubernetes retries until dependencies like Services exist).

Check everything came up:

```bash
kubectl get deployments
kubectl get pods
kubectl get services
kubectl get ingress
```

You should see `frontend-deployment` with 2/2 pods ready, `backend-deployment` with 3/3, `appointment-deployment` with 2/2, and `mongo-deployment` with 1/1.

## 5. Update `/etc/hosts`

```bash
echo "$(minikube ip) hospital.local" | sudo tee -a /etc/hosts
```

(On Windows, edit `C:\Windows\System32\drivers\etc\hosts` as Administrator and add the same line — get the IP from `minikube ip` in PowerShell.)

## 6. Verify routing

Open **https://hospital.local** in your browser. Because the certificate is self-signed, your browser will show a warning ("Your connection is not private" / similar) — that's expected for local development; proceed past it (e.g. "Advanced → Continue"). You should see the React frontend, not an NGINX 404.

From the command line:

```bash
curl -k https://hospital.local/                       # React app HTML
curl -k https://hospital.local/api/health              # backend health check
curl -k https://hospital.local/api/health/appointment  # backend -> appointment, over internal DNS
curl -k https://hospital.local/api/appointments        # appointment service, routed through ingress
```

The `-k` flag tells `curl` to skip certificate verification, since it's self-signed.

## TLS certificate

`tls-secret.yaml` already contains a ready-to-apply self-signed certificate for `hospital.local`, generated with:

```bash
# Step 1: generate a self-signed certificate for local development
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout hospital.key -out hospital.crt -subj '/CN=hospital.local'

# Step 2: turn it into a Kubernetes Secret manifest
kubectl create secret tls hospital-tls \
  --cert=hospital.crt --key=hospital.key --dry-run=client -o yaml > tls-secret.yaml

# Step 3: already referenced in ingress.yaml under spec.tls
# Step 4: verify HTTPS works
curl -k https://hospital.local
```

To generate your **own** certificate instead of using the one committed here (e.g. because a year has passed and it expired, or you just want a fresh one), rerun steps 1–2 above from inside `infra/k8s/`, then `kubectl apply -f tls-secret.yaml` again.

## How internal DNS resolution works here

Every Service gets a DNS name automatically, in the form:

```
http://[service-name].[namespace].svc.cluster.local:[port]
```

Example — the backend calling the appointment service (same namespace, `default`):

```
http://appointment-service.default.svc.cluster.local:5001
```

The **short name** works because both Services live in the same namespace:

```
http://appointment-service:5001   ✓  (same namespace)
```

Cross-namespace calls require the full FQDN:

```
http://appointment-service.hospital-aws.svc.cluster.local:5001
```

This project keeps everything in the `default` namespace, so the short form is what's actually used — see `APPOINTMENT_SERVICE_URL` in `backend-deployment.yaml` and `PATIENTS_SERVICE_URL` in `appointment-deployment.yaml`. Neither pod needs a public IP, a NodePort, or a firewall rule to reach the other — `kube-dns`/`CoreDNS` resolves the Service name to a stable virtual IP that `kube-proxy` load-balances across whichever pods are currently healthy.

## Scaling and self-healing

Each Deployment's `replicas` field is enforced by an underlying ReplicaSet — if a pod crashes, fails its liveness probe, or its node disappears, the ReplicaSet controller creates a replacement automatically. Try it:

```bash
kubectl delete pod <one-of-the-backend-pod-names>
kubectl get pods -w      # watch a new one appear within seconds
```

To scale a deployment manually:

```bash
kubectl scale deployment backend-deployment --replicas=5
```

## Tearing down

```bash
kubectl delete -f infra/k8s/
minikube stop             # or `minikube delete` to remove the whole cluster/VM
```
