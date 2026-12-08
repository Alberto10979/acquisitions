# Acquisitions

Both Docker setups run the Express API on container port 3000. Compose injects
`DATABASE_URL` at runtime. Docker excludes dotenv files from the build context.

| Environment             | App's `DATABASE_URL`                                           | Database                                                            |
| ----------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------- |
| Development and testing | `postgres://neon:npg@neon-local:5432/neondb?sslmode=no-verify` | Neon Local creates a disposable Neon branch from `PARENT_BRANCH_ID` |
| Production              | Pooled Neon Cloud URL for the production branch                | Managed Neon serverless Postgres                                    |

Compose gives exported shell variables precedence over values in `--env-file`.
Clear conflicting exports before switching environments.

## Development

Use Docker with Compose v2.20 or newer for the default Compose file's `include`
support. Neon Local needs internet access to provision branches in Neon.

From the `acquisitions` directory, copy the template if you don't already have
a local configuration.

```bash
cp -n .env.development.example .env.development
```

Set `NEON_API_KEY`, `NEON_PROJECT_ID`, `PARENT_BRANCH_ID`, `ARCJET_KEY`, and a random `JWT_SECRET` in
`.env.development`. Use a parent branch with development or test data. Replace
`neondb` in `NEON_LOCAL_DATABASE_URL` if the parent uses a different database.
Compose maps that URL to the app's `DATABASE_URL`. The app's Neon HTTP driver
uses `http://neon-local:5432/sql`. Drizzle Kit uses the proxy's Postgres wire
endpoint, where `sslmode=no-verify` accommodates the local self-signed
certificate. [Neon Local documentation](https://neon.com/docs/local/neon-local)

```bash
npm run dev:docker
curl http://localhost:3000/health
```

The npm script starts the containers, waits for Neon Local, and runs Drizzle
migrations inside the app container.

The default `docker-compose.yml` includes the development stack. You can use
`docker compose --env-file .env.development up --build -d` for the same setup.
Source edits trigger Node's watch mode.
The migration command verifies database connectivity. The `/health` endpoint
checks that the API is serving requests.

To run an isolated test stack while development is running, give it its own
Compose project and host port. Neon Local provisions a separate child branch.

```bash
APP_PORT=3001 docker compose --env-file .env.development -f docker-compose.dev.yml -p acquisitions-test up --build -d
docker compose --env-file .env.development -f docker-compose.dev.yml -p acquisitions-test exec app npm run db:migrate
curl http://localhost:3001/health
docker compose --env-file .env.development -f docker-compose.dev.yml -p acquisitions-test down
```

Stop the development stack with the same project and env file. Neon Local
deletes its child branch on graceful shutdown.

```bash
docker compose --env-file .env.development -f docker-compose.dev.yml down
```

## Production

```bash
cp -n .env.production.example .env.production
```

Set `DATABASE_URL` to the pooled connection string for the production branch
from the Neon Console. Set `DATABASE_URL_UNPOOLED` to the direct URL for schema
migrations. Provide `ARCJET_KEY` and a strong random `JWT_SECRET`. Keep this
file private or inject these variables from your deployment secret store.
[Neon connection pooling](https://neon.com/docs/connect/connection-pooling)

Apply schema migrations once per release from a deployment job or a machine
with Node 22. Use the production environment values in that job.

```bash
npm ci --include=dev
node --env-file=.env.production node_modules/drizzle-kit/bin.cjs migrate
```

Then start the production stack. It runs the app container, which connects
directly to managed Neon Cloud using the serverless driver.

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d
curl http://localhost:3000/health
```

For secret-store deployments that export environment variables, use the same
Compose command with `--env-file /dev/null` to skip implicit loading of `.env`.
Serve external traffic over HTTPS so clients can use the app's secure
authentication cookies.
