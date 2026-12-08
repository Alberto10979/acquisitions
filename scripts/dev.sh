#!/bin/sh
set -eu

compose() {
    docker compose --env-file .env.development -f docker-compose.dev.yml "$@"
}

if [ ! -f .env.development ]; then
    printf '%s\n' 'Copy .env.development.example to .env.development and fill in the required settings.' >&2
    exit 1
fi

printf '%s\n' 'Building the app and waiting for Neon Local to be ready...'
compose up --build --wait

printf '%s\n' 'Applying Drizzle migrations through Neon Local...'
compose exec -T app npm run db:migrate

printf '%s\n' 'Development environment started. Published app port:'
compose port app 3000
printf '%s\n' 'To stop it, run docker compose --env-file .env.development -f docker-compose.dev.yml down'
