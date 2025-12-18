#!/bin/bash
# Diagnostic script to identify Command Line Tools issues

# #region agent log
fetch() {
  curl -s -X POST 'http://127.0.0.1:7242/ingest/4c12d965-da69-4a96-914d-92f1cc047d48' \
    -H 'Content-Type: application/json' \
    -d "{\"location\":\"diagnose-clt.sh:$1\",\"message\":\"$2\",\"data\":{\"output\":\"$3\"},\"timestamp\":$(date +%s000),\"sessionId\":\"debug-session\",\"runId\":\"diagnose\",\"hypothesisId\":\"A\"}" \
    || echo "{\"location\":\"diagnose-clt.sh:$1\",\"message\":\"$2\",\"data\":{\"output\":\"$3\"},\"timestamp\":$(date +%s000),\"sessionId\":\"debug-session\",\"runId\":\"diagnose\",\"hypothesisId\":\"A\"}" >> /Users/arhamwhoo/Downloads/employee-wellness-app-main/.cursor/debug.log
}
# #endregion agent log

echo "=== Command Line Tools Diagnostics ==="
echo ""

# Check Xcode version
XCODE_VERSION=$(xcodebuild -version 2>&1)
fetch 15 "Xcode version check" "$XCODE_VERSION"
echo "Xcode version:"
echo "$XCODE_VERSION"
echo ""

# Check Command Line Tools path
CLT_PATH=$(xcode-select -p 2>&1)
fetch 20 "Command Line Tools path" "$CLT_PATH"
echo "Command Line Tools path: $CLT_PATH"
echo ""

# Check if Command Line Tools package exists
CLT_INFO=$(pkgutil --pkg-info=com.apple.pkg.CLTools_Executables 2>&1)
fetch 25 "Command Line Tools package info" "$CLT_INFO"
echo "Command Line Tools package info:"
echo "$CLT_INFO"
echo ""

# Check Node.js version
NODE_VERSION=$(node --version 2>&1)
fetch 30 "Node.js version" "$NODE_VERSION"
echo "Node.js version: $NODE_VERSION"
echo ""

# Check npm version
NPM_VERSION=$(npm --version 2>&1)
fetch 35 "npm version" "$NPM_VERSION"
echo "npm version: $NPM_VERSION"
echo ""

# Test if we can compile a simple C program
echo "Testing compilation capability..."
TMPFILE=$(mktemp /tmp/test-compile-XXXXXX.c)
echo 'int main() { return 0; }' > "$TMPFILE"
COMPILE_TEST=$(cc "$TMPFILE" -o "${TMPFILE%.c}" 2>&1)
fetch 40 "Compilation test" "$COMPILE_TEST"
rm -f "$TMPFILE" "${TMPFILE%.c}" 2>/dev/null
echo "$COMPILE_TEST"
echo ""

# Check for specific error in npm operations
echo "Checking if npm operations work..."
cd /Users/arhamwhoo/Downloads/employee-wellness-app-main
NPM_CHECK=$(npm list --depth=0 2>&1 | head -5)
fetch 45 "npm list check" "$NPM_CHECK"
echo "npm list output (first 5 lines):"
echo "$NPM_CHECK"
echo ""

echo "=== Diagnostics Complete ==="



