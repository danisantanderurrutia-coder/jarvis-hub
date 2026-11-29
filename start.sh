#!/bin/bash
# Levanta los 3 módulos (si no están ya corriendo) y el Hub en :4000
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
mkdir -p .pids
node -e '
const c=require("./modules.config.json");
for (const [id,m] of Object.entries(c.modules)) if (!m.feedOnly) console.log([id,m.dir,m.port,m.start].join("|"));
' | while IFS='|' read -r id dir port cmd; do
  if lsof -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then echo "✓ $id ya activo (:$port)"
  else echo "▶ arrancando $id (:$port)"; (cd "$dir" && nohup bash -c "$cmd" > "$OLDPWD/.pids/$id.log" 2>&1 & echo $! > "$OLDPWD/.pids/$id.pid"); fi
done
(sleep 2 && open "http://localhost:4000") &
exec node server.js
