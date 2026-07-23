# Load Node.js into PATH for GUI Git clients that skip shell profiles.

# nvm (macOS, Linux, WSL)
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

# fnm
[ -d "$HOME/.fnm" ] && export PATH="$HOME/.fnm:$PATH"
[ -d "$HOME/.local/share/fnm" ] && export PATH="$HOME/.local/share/fnm:$PATH"

# volta
[ -d "$HOME/.volta/bin" ] && export PATH="$HOME/.volta/bin:$PATH"

# Homebrew (macOS)
if [ -x /opt/homebrew/bin/brew ]; then
  eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null)"
elif [ -x /usr/local/bin/brew ]; then
  eval "$(/usr/local/bin/brew shellenv 2>/dev/null)"
fi

# Common Unix install paths
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

# Windows (Git Bash / SourceTree on Windows)
if [ -n "$PROGRAMFILES" ]; then
  export PATH="$PATH:$PROGRAMFILES/nodejs"
fi
if [ -n "$APPDATA" ]; then
  export PATH="$PATH:$APPDATA/npm:$APPDATA/nvm"
fi
