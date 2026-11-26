#!/usr/bin/env bash
# Only touch a new disposable database in this project's local Compose service.
set -eu
db="writeups_test_$(openssl rand -hex 8)"
docker compose exec -T db createdb -U tracker "$db"
trap 'docker compose exec -T db dropdb --force -U tracker "$db"' EXIT
export DATABASE_URL="$(node --env-file=.env -p '"postgresql://tracker:"+encodeURIComponent(process.env.POSTGRES_PASSWORD)+"@127.0.0.1:5436/"+process.argv[1]' "$db")"
export JWT_SECRET="$(openssl rand -hex 32)"
export ADMIN_SETUP_KEY="$(openssl rand -hex 32)"
node_modules/.bin/prisma migrate deploy >/dev/null
node --experimental-vm-modules ./node_modules/jest/bin/jest.js --config ./test/jest-e2e.json "$@"
