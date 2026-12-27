#!/bin/bash
# Opens the app on a display with no screen and takes its window's picture,
# to check that a Linux package runs (.github/workflows/linux.yml):
#
#   scripts/open-linux.sh screenshots/deb.png shadowrun-bav
#
# Fails if the app closes by itself, or its window hasn't drawn within a
# minute. Needs xvfb, xdotool, x11-utils, and imagemagick.
set -u

# Started plain, it starts itself again inside the display.
if [ "${1:-}" != "--inside" ]; then
  exec dbus-run-session -- xvfb-run -a -s "-screen 0 1280x900x24" bash "$0" --inside "$@"
fi
shift
picture="$1"
shift
mkdir -p "$(dirname "$picture")"

"$@" &
app=$!
trap 'kill "$app" 2>/dev/null' EXIT

colors=0
for _ in $(seq 30); do
  sleep 2
  if ! kill -0 "$app" 2>/dev/null; then
    echo "::error::The app closed by itself."
    exit 1
  fi
  # The window itself, not the whole screen: Tauri's window has an alpha
  # channel, which a picture of a bare screen leaves out.
  window="$(xdotool search --onlyvisible --name '^ShadowrunBAV|ShadowrunBAV$' 2>/dev/null | tail -1)"
  [ -n "$window" ] || continue
  import -window "$window" "$picture" || continue
  # A window that has drawn nothing is a color or two.
  colors="$(identify -format %k "$picture")"
  if [ "$colors" -gt 100 ]; then
    echo "Opened: $picture has $colors colors."
    exit 0
  fi
done

echo "::error::The window didn't draw within a minute (${colors} colors)."
echo "What was on the display:"
xwininfo -root -tree
ps -ef | grep -i -E "webkit|shadowrun" | grep -v grep
exit 1
