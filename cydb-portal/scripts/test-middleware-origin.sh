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

check_runtime_url() {
    actual=$(SOCIAL_MIDDLEWARE_URL="$1" sh -c '. ./docker-entrypoint.d/15-middleware-origin.envsh; printenv SOCIAL_MIDDLEWARE_URL')
    if [ "$actual" != "$2" ]; then
        echo >&2 "Unexpected runtime middleware URL: $actual"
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
check_origin 'HTTPS://middleware.example:65535/path' 'https://middleware.example:65535'
check_origin 'HtTp://localhost:0' 'http://localhost:0'
check_origin 'https://middleware.example:00000065535' 'https://middleware.example:65535'
check_origin 'http://localhost:000000' 'http://localhost:0'
check_runtime_url 'HTTPS://middleware.example:00000080/path/' 'https://middleware.example:80/path/'
check_runtime_url 'HTTP://localhost/path' 'http://localhost/path'
reject_url 'https://middleware.example:65536'
reject_url 'https://middleware.example:99999'
reject_url 'https://middleware.example:00000065536'
reject_url 'https://middleware.example:999999999999999999999999'
reject_url 'http://[::1]:3001'
reject_url 'https://[2001:db8::1]/path'
reject_url ''
reject_url 'javascript:alert(1)'
reject_url 'https://example.com;script-src *'
reject_url 'https://example.com
script-src *'
echo 'Middleware origin checks passed.'
