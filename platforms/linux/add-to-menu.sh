#!/bin/sh
# Puts SouthRush into the menu of your desktop, for this user only. Run it again after moving the folder.
# To take it out again:  ./add-to-menu.sh remove
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd) || exit 1
menu="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
if [ "$1" = remove ]; then rm -f "$menu/southrush.desktop"; echo "SouthRush is no longer in the menu."; exit 0; fi
mkdir -p "$menu" || exit 1
cat > "$menu/southrush.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=SouthRush
Comment=A rhythm run through South Tyrol
Exec="$here/southrush.sh"
Icon=$here/southrush.png
Terminal=false
Categories=Game;ArcadeGame;
StartupWMClass=SouthRush
EOF
echo "SouthRush is in the menu now."
