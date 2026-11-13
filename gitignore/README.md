# YATREE Project Git Ignore Documentation

This directory (`gitignore/`) contains modular and consolidated Git ignore configurations designed for the YATREE repository to prepare it for a **public GitHub release**.

## Files in this Directory

1. **`master.gitignore`**: Consolidated master ignore file containing all rules. You can copy this file to `.gitignore` at the project root.
2. **`environment.gitignore`**: Ignore rules specifically for environment variables, secrets, and credentials.
3. **`dependencies-and-builds.gitignore`**: Ignore rules for `node_modules/`, build outputs (`dist/`, `.vite/`), and test coverage.
4. **`system-and-ide.gitignore`**: Ignore rules for OS files (`.DS_Store`, `Thumbs.db`), IDE temporary files (`.vscode/`, `.idea/`), and log files.

## How to Apply Root `.gitignore`

To apply these rules at the root of the YATREE project, copy `master.gitignore` to `.gitignore` in the project root:

```bash
# PowerShell (Windows)
Copy-Item -Path gitignore/master.gitignore -Destination .gitignore

# Bash / Command Prompt
cp gitignore/master.gitignore .gitignore
```

## Security Guidelines for Public GitHub Repository

Before pushing to a public GitHub repository:
1. Ensure `.env` files (specifically `.env`, `backend/.env`, and `frontend/.env`) are ignored and not staged or committed.
2. Verify `.env.example` files are tracked to provide developers with environment setup instructions without exposing credentials.
3. Keep `package.json`, `package-lock.json`, source code (`src/`), and application datasets (`database/`, `backend/data/`) tracked.
