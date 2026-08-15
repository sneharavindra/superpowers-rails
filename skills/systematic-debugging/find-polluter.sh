#!/usr/bin/env bash
# Bisection script to find which test creates unwanted files/state
# Usage: $0 <file_or_dir_to_check> <test_pattern>
# Example: $0 '.git' 'src/**/*.test.ts'
# Example: $0 'tmp/storage' 'spec/**/*_spec.rb' (Rails RSpec pattern)
# Example: $0 'log/test.log' 'test/**/*_test.rb' (Rails Minitest pattern)

set -e

if [ $# -ne 2 ]; then
  echo "Usage: $0 <file_to_check> <test_pattern>"
  echo "Example: $0 '.git' 'src/**/*.test.ts'"
  echo "Example: $0 'tmp/storage' 'spec/**/*_spec.rb' (Rails RSpec pattern)"
  echo "Example: $0 'log/test.log' 'test/**/*_test.rb' (Rails Minitest pattern)"
  exit 1
fi

POLLUTION_CHECK="$1"
TEST_PATTERN="$2"

echo "🔍 Searching for test that creates: $POLLUTION_CHECK"
echo "Test pattern: $TEST_PATTERN"
echo ""

# Get list of test files (find . emits ./-prefixed paths, so accept the
# pattern written with or without a leading ./)
TEST_PATTERN="${TEST_PATTERN#./}"
# find -path can't match '**/' against zero directory levels, so a pattern
# like src/**/*.test.ts would skip src/top.test.ts; also try the pattern
# with '**/' collapsed to cover files directly under the base directory.
TEST_FILES=$(find . \( -path "./$TEST_PATTERN" -o -path "./${TEST_PATTERN//\*\*\//}" \) | sort -u)
if [ -z "$TEST_FILES" ]; then
  TOTAL=0
else
  TOTAL=$(printf '%s\n' "$TEST_FILES" | wc -l | tr -d ' ')
fi

echo "Found $TOTAL test files"
echo ""

COUNT=0
for TEST_FILE in $TEST_FILES; do
  COUNT=$((COUNT + 1))

  # Skip if pollution already exists
  if [ -e "$POLLUTION_CHECK" ]; then
    echo "⚠️  Pollution already exists before test $COUNT/$TOTAL"
    echo "   Skipping: $TEST_FILE"
    continue
  fi

  echo "[$COUNT/$TOTAL] Testing: $TEST_FILE"

  # Run the test - Rails friendly: handle both RSpec and Minitest
  if [[ "$TEST_FILE" == *"_spec.rb" ]]; then
    bundle exec rspec "$TEST_FILE" > /dev/null 2>&1 || true
  elif [[ "$TEST_FILE" == *"_test.rb" ]]; then
    bundle exec rails test "$TEST_FILE" > /dev/null 2>&1 || true
  else
    npm test "$TEST_FILE" > /dev/null 2>&1 || true
  fi

  # Check if pollution appeared
  if [ -e "$POLLUTION_CHECK" ]; then
    echo ""
    echo "🎯 FOUND POLLUTER!"
    echo "   Test: $TEST_FILE"
    echo "   Created: $POLLUTION_CHECK"
    echo ""
    echo "Pollution details:"
    ls -la "$POLLUTION_CHECK"
    echo ""
    echo "To investigate:"
    if [[ "$TEST_FILE" == *"_spec.rb" ]]; then
      echo "  bundle exec rspec $TEST_FILE    # Run just this test"
    elif [[ "$TEST_FILE" == *"_test.rb" ]]; then
      echo "  bundle exec rails test $TEST_FILE    # Run just this test"
    else
      echo "  npm test $TEST_FILE    # Run just this test"
    fi
    echo "  cat $TEST_FILE         # Review test code"
    exit 1
  fi
done

echo ""
echo "✅ No polluter found - all tests clean!"
exit 0
