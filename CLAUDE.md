# Repo notes for Claude Code

Every agent rule lives in `.cursor/rules/*.mdc`, and `AGENTS.md` is generated
from those files and `.cursor/repo-notes.md` (`pnpm run gen:agents`). Never
edit `AGENTS.md` or put rules here: edit the sources and regenerate. Claude Code
loads the generated file, with the full text of every rule, through this import:

@AGENTS.md
