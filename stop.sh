#!/bin/bash
cd "$(dirname "$0")"
for f in .pids/*.pid; do [ -f "$f" ] && kill "$(cat "$f")" 2>/dev/null && rm "$f"; done; echo "Módulos lanzados por el Hub detenidos."
