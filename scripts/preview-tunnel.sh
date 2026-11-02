#!/usr/bin/env bash
# Password-gated Cloudflare quick tunnel for phone / remote UI previews.
# Prints URL + basic-auth credentials to stdout.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ASTRO_PORT="${ASTRO_PORT:-4321}"
PROXY_PORT="${PROXY_PORT:-4322}"
PREVIEW_USER="${PREVIEW_USER:-donaid}"
SESSION="${PREVIEW_TUNNEL_SESSION:-preview-tunnel}"
PASS_FILE="${PREVIEW_PASS_FILE:-/tmp/donaid-preview-pass.txt}"
TUNNEL_LOG="${PREVIEW_TUNNEL_LOG:-/tmp/donaid-cloudflared.log}"
CLOUDFLARED_BIN="${CLOUDFLARED_BIN:-}"

TMUX=(tmux)
if [[ -f /exec-daemon/tmux.portal.conf ]]; then
	TMUX=(tmux -f /exec-daemon/tmux.portal.conf)
fi

ensure_cloudflared() {
	if [[ -n "$CLOUDFLARED_BIN" && -x "$CLOUDFLARED_BIN" ]]; then
		return
	fi
	if command -v cloudflared >/dev/null 2>&1; then
		CLOUDFLARED_BIN="$(command -v cloudflared)"
		return
	fi
	if [[ -x /tmp/cloudflared ]]; then
		CLOUDFLARED_BIN=/tmp/cloudflared
		return
	fi

	local arch cf
	arch="$(uname -m)"
	case "$arch" in
		x86_64 | amd64) cf=amd64 ;;
		aarch64 | arm64) cf=arm64 ;;
		*) cf=amd64 ;;
	esac
	curl -fsSL "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${cf}" \
		-o /tmp/cloudflared
	chmod +x /tmp/cloudflared
	CLOUDFLARED_BIN=/tmp/cloudflared
}

ensure_dev_server() {
	if pnpm exec astro dev status >/dev/null 2>&1; then
		return
	fi
	pnpm exec astro dev --background --host 0.0.0.0 --port "$ASTRO_PORT"
	# Wait until the status command reports a running server.
	local i
	for i in $(seq 1 30); do
		if pnpm exec astro dev status >/dev/null 2>&1; then
			return
		fi
		sleep 0.5
	done
	echo "Astro dev server failed to start" >&2
	exit 1
}

ensure_password() {
	if [[ -n "${PREVIEW_PASS:-}" ]]; then
		printf '%s' "$PREVIEW_PASS" >"$PASS_FILE"
	elif [[ ! -s "$PASS_FILE" ]]; then
		openssl rand -base64 9 | tr -d '/+=' | head -c 12 >"$PASS_FILE"
	fi
	chmod 600 "$PASS_FILE"
}

start_session() {
	"${TMUX[@]}" has-session -t "=$SESSION" 2>/dev/null && \
		"${TMUX[@]}" kill-session -t "$SESSION"

	: >"$TUNNEL_LOG"
	"${TMUX[@]}" new-session -d -s "$SESSION" -c "$ROOT" -- "${SHELL:-bash}" -l
	"${TMUX[@]}" send-keys -t "$SESSION:0.0" \
		"PREVIEW_USER='$PREVIEW_USER' PREVIEW_PASS='$(cat "$PASS_FILE")' PREVIEW_PORT='$PROXY_PORT' PREVIEW_TARGET='http://127.0.0.1:$ASTRO_PORT' node '$ROOT/scripts/preview-auth-proxy.mjs'" \
		C-m
	"${TMUX[@]}" split-window -t "$SESSION:0" -c "$ROOT"
	"${TMUX[@]}" send-keys -t "$SESSION:0.1" \
		"'$CLOUDFLARED_BIN' tunnel --url 'http://127.0.0.1:$PROXY_PORT' --no-autoupdate 2>&1 | tee '$TUNNEL_LOG'" \
		C-m
}

wait_for_url() {
	local i url
	for i in $(seq 1 45); do
		url="$(grep -Eo 'https://[a-zA-Z0-9.-]+\.trycloudflare\.com' "$TUNNEL_LOG" 2>/dev/null | head -1 || true)"
		if [[ -n "$url" ]]; then
			printf '%s\n' "$url"
			return
		fi
		sleep 1
	done
	echo "Timed out waiting for trycloudflare.com URL. See $TUNNEL_LOG" >&2
	exit 1
}

ensure_cloudflared
ensure_dev_server
ensure_password
start_session
URL="$(wait_for_url)"

# Sanity: proxy rejects anonymous, accepts credentials.
curl -sf -o /dev/null -w '' "http://127.0.0.1:$PROXY_PORT/" && {
	echo "Auth proxy unexpectedly allowed anonymous access" >&2
	exit 1
} || true
code="$(curl -s -o /dev/null -w '%{http_code}' -u "$PREVIEW_USER:$(cat "$PASS_FILE")" "http://127.0.0.1:$PROXY_PORT/")"
if [[ "$code" != "200" ]]; then
	echo "Auth proxy check failed (HTTP $code)" >&2
	exit 1
fi

cat <<EOF
Phone preview ready (Cloudflare quick tunnel + basic auth)

URL:  $URL
User: $PREVIEW_USER
Pass: $(cat "$PASS_FILE")

Stop: tmux kill-session -t $SESSION
EOF
