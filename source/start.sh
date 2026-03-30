#!/bin/bash
# Start Management Team Evaluator
if [ -z "$GENSPARK_API_KEY" ]; then
  echo "ERROR: GENSPARK_API_KEY environment variable is required"
  exit 1
fi
NODE_ENV=production node dist/index.cjs
