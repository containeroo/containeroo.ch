---
title: "Installation"
description: "Guide to install cloudflare-operator"
weight: 30
---

This guide walks you through installing cloudflare-operator.

## Prerequisites

- Install Helm 3
- A Kubernetes cluster with CRD validation ratcheting enabled for v1.11.0. Kubernetes enables this feature by default from 1.30 and marks it stable in 1.33. [Kubernetes CRD validation](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/#validation-ratcheting)

## Install cloudflare-operator

### Helm repository

Add the cloudflare-operator Helm chart repository:

```bash
helm repo add containeroo https://charts.containeroo.ch
```

Update the Helm chart repository:

```bash
helm repo update
```

### Custom Resource Definitions

As per the Helm best practices, cloudflare-operator Helm chart doesn't ship with CRDs.

To install the latest CRDs, run the following command:

```bash
kubectl apply -f https://github.com/containeroo/cloudflare-operator/releases/latest/download/crds.yaml
```

If you want to install a specific version of CRDs, run the following command:

```bash
export VERSION=x.y.z
kubectl apply -f https://github.com/containeroo/cloudflare-operator/releases/download/v${VERSION}/crds.yaml
```

### Operator installation

#### Default installation

To install the latest version of cloudflare-operator, run the following command:

```bash
helm upgrade --install \
  cloudflare-operator containeroo/cloudflare-operator \
  --namespace cloudflare-operator \
  --create-namespace
```

If you want to install a specific version of cloudflare-operator, run the following command:

```bash
export VERSION=x.y.z
helm upgrade --install \
  cloudflare-operator containeroo/cloudflare-operator \
  --namespace cloudflare-operator \
  --create-namespace \
  --version ${VERSION}
```

#### Customized installation

Create a `values.yaml` file.\
A full list of all supported Helm values can be found <a href="https://artifacthub.io/packages/helm/containeroo/cloudflare-operator" target="blank">here</a>.

Example `values.yaml` file:

```yaml
---
gatewayAPI:
  enabled: true

resources:
  requests:
    cpu: 10m
    memory: 64Mi
```

Leave `image.tag` empty unless you intentionally need to override it; the chart uses its tested `appVersion` by default. Enabling `gatewayAPI` also requires the Gateway API CRDs to be installed in the cluster.

Run the following command to install cloudflare-operator with the customized Helm values:

```bash
helm upgrade --install \
  cloudflare-operator containeroo/cloudflare-operator \
  --namespace cloudflare-operator \
  --create-namespace \
  --values values.yaml
```

## Upgrading to v1.11.0

Apply the v1.11.0 CRDs before upgrading to chart 1.11.0. The new controller uses status fields from these CRDs to recover DNS records after an interrupted create or zone move. Existing record IDs are retained. If any dynamic IP sources use Secret-backed headers, authorize their destination and header keys before upgrading. [Dynamic IP example](/docs/cloudflare-operator/guides/dynamic_ip/#fetching-ip-from-an-api)

For the first upgrade from chart 1.10.10 or earlier, scale the existing manager to zero and wait for its Pod to exit if the cluster requires a strict single-writer cutover. Existing DNS continues to resolve during this pause. After the upgrade, verify the Deployment has one available replica and restore its replica count to one if necessary. Chart 1.11.0 uses a namespace-scoped Lease and disables surge Pods.

The chart continues to serve HTTP metrics by default. Setting `metrics.secure: true` enables HTTPS and Kubernetes authentication and authorization. For a secure PodMonitor, supply the serving certificate in `metrics.certSecretName`, set `metrics.podMonitor.tlsConfig.serverName` to a certificate DNS name, and configure CA trust in the PodMonitor namespace. The chart creates a dedicated metrics reader when no scrape credential is supplied.

### OpenShift

The chart leaves the UID and group unset so OpenShift can assign them. For a namespace using `restricted-v3`, set the top-level chart value `hostUsers: false` on nodes that support pod user namespaces. The project’s assigned UID and GID ranges must fit the pod mapping (up to 65535 with the default mapping). [OpenShift user namespace configuration](https://docs.redhat.com/en/documentation/openshift_container_platform/4.21/html/nodes/working-with-pods#nodes-pods-user-namespaces)

The image is published for Linux amd64 and arm64. On OpenShift, use DNSRecord, Kubernetes Ingress, or the supported Gateway API resources. Native `route.openshift.io/Route` objects have no controller in this release. [OpenShift security context constraints](https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/authentication_and_authorization/index)
