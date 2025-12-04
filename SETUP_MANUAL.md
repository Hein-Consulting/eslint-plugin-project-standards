# Alternative: Manuelle Git-Schritte

Falls du das Script nicht nutzen möchtest, hier die manuellen Schritte:

## Option A: GitHub CLI (Einfachste Methode)

```bash
# 1. Wechsel ins Plugin-Verzeichnis
cd /Users/marcushein/Documents/webseite/eslint-plugin-local

# 2. Git initialisieren
git init

# 3. Dateien hinzufügen
git add -A

# 4. Erster Commit
git commit -m "feat: initial release v1.0.0"

# 5. GitHub CLI Login (falls noch nicht eingeloggt)
gh auth login

# 6. Private Repository erstellen und pushen
gh repo create eslint-plugin-project-standards \
  --private \
  --source=. \
  --push \
  --description="Custom ESLint plugin for project standards"
```

## Option B: GitHub Web UI (Klassisch)

```bash
# 1. Wechsel ins Plugin-Verzeichnis
cd /Users/marcushein/Documents/webseite/eslint-plugin-local

# 2. Git initialisieren
git init

# 3. Dateien hinzufügen
git add -A

# 4. Erster Commit
git commit -m "feat: initial release v1.0.0"

# 5. Erstelle Repository auf GitHub:
#    - Gehe zu https://github.com/new
#    - Name: eslint-plugin-project-standards
#    - Visibility: PRIVATE ✅
#    - NO README, NO .gitignore (haben wir schon)
#    - Klicke "Create repository"

# 6. Remote hinzufügen (ersetze USERNAME mit deinem GitHub-Namen)
git remote add origin https://github.com/USERNAME/eslint-plugin-project-standards.git

# 7. Pushen
git branch -M main
git push -u origin main
```

## Option C: Nur lokales Git (Kein GitHub)

```bash
# Wenn du es erstmal nur lokal sichern willst:
cd /Users/marcushein/Documents/webseite/eslint-plugin-local
git init
git add -A
git commit -m "feat: initial release v1.0.0"

# Später zu GitHub pushen:
gh repo create eslint-plugin-project-standards --private --source=. --push
```

## Datei-Status Check

Vor dem Commit prüfen:

```bash
cd /Users/marcushein/Documents/webseite/eslint-plugin-local
ls -la

# Sollte zeigen:
# - index.js (467 Zeilen, optimiert)
# - package.json (erweitert)
# - README.md (komplett mit Beispielen)
# - CHANGELOG.md (Version History)
# - .gitignore
# - setup-github.sh
```

## Nach GitHub-Push

Installation in anderen Projekten:

```bash
# SSH (empfohlen)
npm install git+ssh://git@github.com/marcushein/eslint-plugin-project-standards.git

# HTTPS
npm install git+https://github.com/marcushein/eslint-plugin-project-standards.git

# Mit Version Tag (nach git tag v1.0.0)
npm install git+https://github.com/marcushein/eslint-plugin-project-standards.git#v1.0.0
```
