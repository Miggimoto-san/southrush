#!/bin/sh
# Starts SouthRush in a window of its own, with a browser that is already on this computer.
# Nothing is installed and nothing is downloaded. Records and settings stay in the folder "store" named below.
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd) || exit 1
page="$here/southrush.html"
[ -f "$page" ] || { echo "southrush.html is missing next to this script." >&2; exit 1; }
store="${XDG_DATA_HOME:-$HOME/.local/share}/SouthRush"

play() { # $1 = folder for records, the rest = the browser
  store=$1; shift
  mkdir -p "$store" && cp -f "$page" "$store/southrush.html" || exit 1
  address="file://$(printf %s "$store" | sed 's/%/%25/g; s/ /%20/g; s/#/%23/g; s/?/%3F/g')/southrush.html"
  exec "$@" --app="$address" --user-data-dir="$store/profile" --class=SouthRush \
    --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check \
    --disable-background-networking --disable-component-update --disable-sync --no-pings --window-size=1280,800
}

for b in google-chrome google-chrome-stable chromium chromium-browser microsoft-edge microsoft-edge-stable brave-browser brave vivaldi; do
  p=$(command -v "$b" 2>/dev/null) || continue
  # A browser from the Snap store may only use its own folder.
  case "$p" in
    /snap/bin/*) play "$HOME/snap/$b/common/SouthRush" "$p" ;;
  esac
  if [ "$b" = chromium-browser ] && [ -d /snap/chromium ]; then play "$HOME/snap/chromium/common/SouthRush" "$p"; fi
  play "$store" "$p"
done

# Browsers from Flathub: each one may use its own folder below ~/.var/app
if command -v flatpak >/dev/null 2>&1; then
  for id in com.google.Chrome org.chromium.Chromium com.microsoft.Edge com.brave.Browser; do
    if flatpak info "$id" >/dev/null 2>&1; then play "$HOME/.var/app/$id/data/SouthRush" flatpak run "$id"; fi
  done
fi

# No Chrome, Chromium, Edge or Brave: the normal browser opens the page. Music then starts with the first click.
mkdir -p "$store" && cp -f "$page" "$store/southrush.html" || exit 1
exec xdg-open "$store/southrush.html"
