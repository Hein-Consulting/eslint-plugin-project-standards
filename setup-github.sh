#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# Automatisches Setup für GitHub-Repo mit Branch-Protection + CI-/Backup-Stub
# Usage:
#   ./setup-github.sh [--yes] [--repo-name NAME] [--description DESC]
#                     [--branch main|master] [--protect-branch] [--ci-stub]
#
# Optionen:
#   --yes              Ohne Nachfrage Repository erstellen und pushen
#   --repo-name NAME   Name des GitHub-Repos (default: eslint-plugin-project-standards)
#   --description DESC Beschreibung für das Repo
#   --branch BRANCH    Default-Branch, z. B. main oder master (default: main)
#   --protect-branch   Branch Protection für BRANCH setzen
#   --ci-stub          CI-Workflow (GitHub Actions) Stub erzeugen
#   -h|--help          Hilfe anzeigen
# -----------------------------------------------------------------------------

set -euo pipefail
trap 'on_error $LINENO' ERR

readonly DEFAULT_REPO_NAME="eslint-plugin-project-standards"
readonly DEFAULT_DESCRIPTION="Custom ESLint plugin enforcing project standards (Next.js, Tailwind, Catalyst UI)"
readonly DEFAULT_BRANCH="main"

# Konfigurierbare Werte
REPO_NAME="$DEFAULT_REPO_NAME"
DESCRIPTION="$DEFAULT_DESCRIPTION"
BRANCH="$DEFAULT_BRANCH"

AUTO_YES=false
PROTECT_BRANCH=false
CI_STUB=false

log_info()  { printf "ℹ️  [INFO]  %s\n" "$*"; }
log_warn()  { printf "⚠️  [WARN]  %s\n" "$*" >&2; }
log_error() { printf "❌ [ERROR] %s\n" "$*" >&2; }
on_error()  { log_error "Fehler in Zeile $1. Beende."; exit 1; }

usage() {
  cat <<EOF
Usage: $0 [--yes] [--repo-name NAME] [--description DESC] [--branch BRANCH]
          [--protect-branch] [--ci-stub] [-h|--help]

Options:
  --yes              Ohne Nachfrage Repository erstellen & pushen
  --repo-name NAME   Name des GitHub-Repos (default: $DEFAULT_REPO_NAME)
  --description DESC Beschreibung für das Repo
  --branch BRANCH    Default-Branch (default: $DEFAULT_BRANCH)
  --protect-branch   Branch Protection für den Default-Branch setzen
  --ci-stub          GitHub Actions Workflow Datei erstellen (CI-Stub)
  -h|--help          Diese Hilfe anzeigen

Examples:
  # Einfaches Setup (interaktiv)
  ./setup-github.sh

  # Automatisch ohne Nachfrage
  ./setup-github.sh --yes

  # Mit Branch Protection und CI
  ./setup-github.sh --yes --protect-branch --ci-stub

  # Custom Repo Name
  ./setup-github.sh --repo-name my-custom-plugin
EOF
  exit 0
}

parse_args() {
  while (( "$#" )); do
    case "$1" in
      --yes) AUTO_YES=true; shift ;;
      --repo-name)
        if [ -z "${2:-}" ]; then log_error "--repo-name benötigt Argument"; exit 1; fi
        REPO_NAME="$2"; shift 2 ;;
      --description)
        if [ -z "${2:-}" ]; then log_error "--description benötigt Argument"; exit 1; fi
        DESCRIPTION="$2"; shift 2 ;;
      --branch)
        if [ -z "${2:-}" ]; then log_error "--branch benötigt Argument"; exit 1; fi
        BRANCH="$2"; shift 2 ;;
      --protect-branch) PROTECT_BRANCH=true; shift ;;
      --ci-stub) CI_STUB=true; shift ;;
      -h|--help) usage ;;
      *) log_error "Unbekannte Option: $1"; usage ;;
    esac
  done
}

main() {
  parse_args "$@"

  echo "🚀 ESLint Plugin Project Standards - GitHub Setup"
  echo "=================================================="
  echo ""
  log_info "Repo: $REPO_NAME, Branch: $BRANCH"
  log_info "Description: $DESCRIPTION"
  log_info "Protect branch: $PROTECT_BRANCH"
  log_info "CI-Stub: $CI_STUB"
  echo ""

  # Prüfen: gh CLI vorhanden
  if ! command -v gh &>/dev/null; then
    log_error "GitHub CLI (gh) fehlt. Installiere mit: brew install gh"
    exit 1
  fi
  log_info "✅ gh CLI gefunden"

  # Optional: Login prüfen
  if ! gh auth status &>/dev/null; then
    log_info "🔐 GitHub Login erforderlich..."
    gh auth login
  fi
  log_info "✅ GitHub Login OK"
  echo ""

  # Repo initialisieren
  cd "$(dirname "${BASH_SOURCE[0]}")" || { log_error "Verzeichniswechsel fehlgeschlagen"; exit 1; }
  log_info "� Working directory: $(pwd)"

  if [ ! -d .git ]; then
    git init
    log_info "✅ Git init"
  else
    log_warn "Git Repository existiert bereits"
  fi

  git add -A
  if ! git diff --cached --quiet 2>/dev/null; then
    git commit -m "feat: initial release v1.0.0

- 10 custom ESLint rules
- Performance optimized (helper functions, pre-compiled regex)
- Auto-fix support for 3 rules
- Dynamic configuration via standards.checklist.json
- ESLint 9 Flat Config compatible
- Next.js, Tailwind CSS, Catalyst UI support"
    log_info "✅ Erste Commit erstellt"
  else
    log_info "ℹ️  Keine Änderungen zum Committen"
  fi
  echo ""

  # GitHub Repo erstellen & Push
  log_info "� Erstelle privates GitHub Repository..."
  if $AUTO_YES; then
    gh repo create "$REPO_NAME" \
      --private \
      --source=. \
      --push \
      --description "$DESCRIPTION" \
      --disable-wiki
    log_info "✅ Repo erstellt & gepusht (ohne Nachfrage)"
  else
    read -p "Repository erstellen & pushen? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
      log_warn "Abgebrochen"
      exit 1
    fi
    gh repo create "$REPO_NAME" \
      --private \
      --source=. \
      --push \
      --description "$DESCRIPTION" \
      --disable-wiki
    log_info "✅ Repo erstellt & gepusht"
  fi
  echo ""

  # Branch-Protection setzen, falls gewünscht
  if $PROTECT_BRANCH; then
    log_info "🔐 Setze Branch-Protection für Branch '$BRANCH'"

    # Hole GitHub Owner dynamisch
    OWNER=$(gh repo view --json owner --jq '.owner.login' 2>/dev/null || echo "")
    if [ -z "$OWNER" ]; then
      log_error "Konnte GitHub Owner nicht ermitteln"
      exit 1
    fi

    # Branch-Protection via GitHub API
    # Note: Erfordert ggf. Admin-Rechte auf Repo
    gh api \
      -X PUT \
      -H "Accept: application/vnd.github+json" \
      "/repos/$OWNER/$REPO_NAME/branches/$BRANCH/protection" \
      -f required_status_checks='null' \
      -f enforce_admins=true \
      -f required_pull_request_reviews='{"required_approving_review_count":1}' \
      -f restrictions='null' \
      --silent || log_warn "Branch-Protection fehlgeschlagen (Admin-Rechte erforderlich?)"

    log_info "✅ Branch-Protection gesetzt (oder übersprungen)"
    echo ""
  fi

  # Optional: CI-Stub generieren
  if $CI_STUB; then
    log_info "🤖 Erstelle CI-Workflow (GitHub Actions)..."
    mkdir -p .github/workflows
    cat <<EOF > .github/workflows/ci.yml
name: CI

on:
  push:
    branches:
      - $BRANCH
  pull_request:
    branches:
      - $BRANCH

jobs:
  lint:
    name: ESLint Plugin Validation
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Validate plugin structure
        run: |
          node -e "const plugin = require('./index.js'); console.log('✅ Plugin loaded:', Object.keys(plugin.rules).length, 'rules');"

      - name: Check for syntax errors
        run: node --check index.js

      - name: Validate package.json
        run: npm pkg get name version description
EOF

    git add .github/workflows/ci.yml
    git commit -m "chore: add CI workflow for plugin validation"
    git push origin "$BRANCH"
    log_info "✅ CI-Stub erstellt und gepusht"
    echo ""
  fi

  # Zusammenfassung
  echo "🎉 SETUP ABGESCHLOSSEN!"
  echo "======================"
  echo ""
  log_info "📦 Repository URL:"
  gh repo view --json url --jq '.url'
  echo ""
  
  # Hole Owner dynamisch für die Installation-Anleitung
  OWNER=$(gh repo view --json owner --jq '.owner.login' 2>/dev/null || echo "mhein1983")
  
  log_info "🔧 Installation in anderem Projekt:"
  echo "   npm install git+https://github.com/$OWNER/$REPO_NAME.git"
  echo ""
  log_info "📝 Nächste Schritte:"
  echo "   1. Repository auf GitHub öffnen und prüfen"
  echo "   2. Optional: Weitere Branch Protection Rules"
  echo "   3. Optional: Release erstellen (gh release create v1.0.0)"
  if ! $CI_STUB; then
    echo "   4. Optional: CI-Workflow hinzufügen (--ci-stub)"
  fi
  echo ""
  
  # Browser öffnen (optional)
  log_info "🌐 Repository im Browser öffnen..."
  gh repo view --web
}

main "$@"

