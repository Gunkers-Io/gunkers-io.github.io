#!/bin/sh
# Publish only when everything passes: every script must parse, and the page test (if given) must be clean. tools/ship.sh "message" [test command]
set -e
for f in src/*.js; do node --check --input-type=module < "$f" || { echo "NOT SHIPPED: $f"; exit 1; }; done
if [ -n "$2" ]; then out=$(sh -c "$2" 2>&1) || { echo "$out" | tail -5; echo 'NOT SHIPPED: test failed'; exit 1; }; echo "$out" | tail -3; if echo "$out" | grep -q '^ERR\|^wide'; then echo 'NOT SHIPPED: errors on the page'; exit 1; fi; fi
git add -A; git commit -qm "$1"; git pull -q --rebase; git push -q origin HEAD:main; echo SHIPPED
