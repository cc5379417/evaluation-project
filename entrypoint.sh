#!/bin/sh

echo "Waiting for database to stabilize..."
sleep 3

echo "Running automatic database migrations..."
npx prisma db push --accept-data-loss

echo "Starting evaluation application..."
npm run start