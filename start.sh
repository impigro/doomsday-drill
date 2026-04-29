#!/usr/bin/env bash
cd "$(dirname "$0")"
. ~/.nvm/nvm.sh && nvm use --lts > /dev/null 2>&1
[ -d node_modules ] || npm install
npm run dev -- --host
