# Jarvis Hub
Centro de mando unificado de la Jarvis Suite. Un shell (HUD) en `http://localhost:4000` que integra:
- **Operator** (`../01_jarvis_operator`, :3000)
- **Finance** (`../03_inversiones`, :5180)
- **Security** (`../02_seguridad_sentinel`, :8765)

Cada módulo conserva su propio repo y proceso; el Hub los arranca (`./start.sh`), consulta su estado y agrega widgets en la vista Comando.
`./stop.sh` detiene los módulos lanzados por el Hub. Configuración en `modules.config.json`.
