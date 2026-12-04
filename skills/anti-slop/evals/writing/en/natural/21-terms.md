The ingress controller terminates TLS, then forwards the request to the service. Each service has its own timeout — the gateway one is shorter on purpose.

To roll back:

1. Pause the pipeline.
2. Run the rollback job for the previous tag.
3. Check the error rate on the billing endpoint.

The rollback job does not revert database migrations. If the release added a column, leave it; the old code ignores it.
