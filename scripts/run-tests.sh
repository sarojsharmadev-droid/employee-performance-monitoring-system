#!/bin/bash

echo "Running backend tests..."
cd backend
PYTHONPATH=. pytest

echo "Running frontend tests..."
cd ../frontend
npm run test:run