#!/bin/bash
# Test script to reproduce Command Line Tools error

# #region agent log
log_event() {
  echo "{\"location\":\"test-install.sh:$1\",\"message\":\"$2\",\"data\":{$3},\"timestamp\":$(date +%s000),\"sessionId\":\"debug-session\",\"runId\":\"test\",\"hypothesisId\":\"$4\"}" >> /Users/arhamwhoo/Downloads/employee-wellness-app-main/.cursor/debug.log
}
# #endregion agent log

cd /Users/arhamwhoo/Downloads/employee-wellness-app-main

log_event 10 "Starting npm install test" "\"command\":\"npm install\"" "A"

echo "Testing npm install in root directory..."
npm install 2>&1 | tee /tmp/npm-install-root.log
ROOT_EXIT=$?
log_event 15 "Root npm install completed" "\"exitCode\":$ROOT_EXIT" "A"

if [ $ROOT_EXIT -ne 0 ]; then
  echo "Error detected in root npm install"
  log_event 20 "Error in root npm install" "\"output\":\"$(head -50 /tmp/npm-install-root.log | tail -20 | tr '\n' ' ')\"" "A"
fi

echo ""
echo "Testing npm install in server directory..."
cd server
log_event 25 "Starting server npm install" "\"command\":\"cd server && npm install\"" "B"
npm install 2>&1 | tee /tmp/npm-install-server.log
SERVER_EXIT=$?
log_event 30 "Server npm install completed" "\"exitCode\":$SERVER_EXIT" "B"

if [ $SERVER_EXIT -ne 0 ]; then
  echo "Error detected in server npm install"
  log_event 35 "Error in server npm install" "\"output\":\"$(head -50 /tmp/npm-install-server.log | tail -20 | tr '\n' ' ')\"" "B"
fi

cd ..

echo ""
echo "Testing npm install in client directory..."
cd client
log_event 40 "Starting client npm install" "\"command\":\"cd client && npm install\"" "C"
npm install 2>&1 | tee /tmp/npm-install-client.log
CLIENT_EXIT=$?
log_event 45 "Client npm install completed" "\"exitCode\":$CLIENT_EXIT" "C"

if [ $CLIENT_EXIT -ne 0 ]; then
  echo "Error detected in client npm install"
  log_event 50 "Error in client npm install" "\"output\":\"$(head -50 /tmp/npm-install-client.log | tail -20 | tr '\n' ' ')\"" "C"
fi

cd ..

echo ""
echo "=== Summary ==="
echo "Root install: $ROOT_EXIT"
echo "Server install: $SERVER_EXIT"
echo "Client install: $CLIENT_EXIT"

