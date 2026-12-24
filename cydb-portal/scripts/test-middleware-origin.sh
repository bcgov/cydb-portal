#!/bin/sh

# Verify that the nginx startup script extracts valid middleware origins and
# rejects invalid URLs that could produce an unsafe CSP configuration.
# Run from the cydb-portal directory with: sh scripts/test-middleware-origin.sh
set -eu

check_origin() {
    actual=$(SOCIAL_MIDDLEWARE_URL="$1" sh -c '. ./docker-entrypoint.d/15-middleware-origin.envsh; printf "%s" "$SOCIAL_MIDDLEWARE_ORIGIN"')
    if [ "$actual" != "$2" ]; then
        echo >&2 "Unexpected middleware origin: $actual"
        exit 1
    fi
}

reject_url() {
    if SOCIAL_MIDDLEWARE_URL="$1" sh -c '. ./docker-entrypoint.d/15-middleware-origin.envsh' 2>/dev/null; then
        echo >&2 "Invalid middleware URL was accepted."
        exit 1
    fi
}

check_origin 'http://localhost:3001/path/' 'http://localhost:3001'
check_origin 'https://middleware.example' 'https://middleware.example'
check_origin 'http://127.0.0.1:3001' 'http://127.0.0.1:3001'
reject_url 'http://[::1]:3001'
reject_url 'https://[2001:db8::1]/path'
reject_url ''
reject_url 'javascript:alert(1)'
reject_url 'https://example.com;script-src *'
reject_url 'https://example.com
script-src *'
echo 'Middleware origin checks passed.'
