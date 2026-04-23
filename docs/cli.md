# CLI Usage

This project is primarily a browser-based tool. It does not ship a standalone CLI.

For local tool detection, users can run the following shell commands directly in their terminal and paste the output into the web interface if desired:

| Tool | Detection Command |
|------|-------------------|
| Homebrew | `which brew || echo "not installed"` |
| pip | `which pip || which pip3 || echo "not installed"` |
| Rustup | `which rustup || echo "not installed"` |
| npm | `which npm || echo "not installed"` |
| Docker | `which docker || echo "not installed"` |
| conda | `which conda || echo "not installed"` |

The application provides these commands inline with one-click copy buttons.
