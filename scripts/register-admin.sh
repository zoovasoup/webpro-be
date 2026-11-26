#!/usr/bin/env bash
set -eu
read -rsp 'New admin password (12 characters minimum, 72 bytes maximum): ' password
printf '\n'
printf '%s' "$password" | node --env-file=.env --input-type=module -e '
  import { readFileSync } from "node:fs";
  if (!process.env.ADMIN_SETUP_KEY) throw new Error("ADMIN_SETUP_KEY missing");
  const r = await fetch("http://127.0.0.1:" + (process.env.PORT || 3000) + "/auth/register", {
    method: "POST",
    headers: {"Content-Type":"application/json","X-Setup-Key":process.env.ADMIN_SETUP_KEY},
    body: JSON.stringify({password:readFileSync(0,"utf8")})
  });
  console.log(r.status, await r.text());
  if (!r.ok) process.exitCode=1;
'
