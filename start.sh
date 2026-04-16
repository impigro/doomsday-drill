#!/usr/bin/env bash
cd "$(dirname "$0")"
. ~/.nvm/nvm.sh && nvm use --lts > /dev/null 2>&1
npm run dev
