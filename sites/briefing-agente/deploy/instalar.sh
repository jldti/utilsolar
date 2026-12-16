#!/usr/bin/env bash
# Instala/atualiza o agente de briefing na vps-nova. Idempotente.
# Uso (do PC): tar czf - -C sites/briefing-agente . | ssh vps-nova 'mkdir -p /opt/briefing-agente && tar xzf - -C /opt/briefing-agente && bash /opt/briefing-agente/deploy/instalar.sh'
set -euo pipefail
APP=/opt/briefing-agente
DADOS=/var/lib/briefing-agente
id briefing >/dev/null 2>&1 || useradd --system --home "$DADOS" --shell /usr/sbin/nologin briefing
mkdir -p "$DADOS" /etc/briefing-agente
chown -R briefing:briefing "$DADOS"; chmod 750 "$DADOS"

# chave da API: reaproveita a que já existe na VPS (decisão do dono, 16/12/2026). Nunca é impressa.
if [ ! -f /etc/briefing-agente/env ]; then
  K=$(grep -h '^ANTHROPIC_API_KEY=' /var/www/afonso2026-ia/.env | head -1)
  [ -n "$K" ] || { echo "SEM-CHAVE"; exit 1; }
  printf '%s\nDADOS=%s\nPORTA=3350\n' "$K" "$DADOS" > /etc/briefing-agente/env
  chmod 640 /etc/briefing-agente/env; chgrp briefing /etc/briefing-agente/env
fi

cd "$APP"
[ -f package.json ] || cat > package.json <<'JSON'
{"name":"briefing-agente","private":true,"type":"module","dependencies":{}}
JSON
npm install --omit=dev --no-audit --no-fund @anthropic-ai/sdk@latest >/dev/null 2>&1
node -e "console.log('sdk', require('./node_modules/@anthropic-ai/sdk/package.json').version)"

# voz: venv com faster-whisper + edge-tts
if [ ! -x "$APP/venv/bin/python" ]; then python3 -m venv "$APP/venv"; fi
"$APP/venv/bin/pip" install -q --upgrade pip >/dev/null
"$APP/venv/bin/pip" install -q faster-whisper edge-tts >/dev/null
# baixa o modelo uma vez, como o usuário do serviço
sudo -u briefing HOME="$DADOS" "$APP/venv/bin/python" -c "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')" >/dev/null 2>&1
chown -R root:root "$APP"; chmod -R a+rX "$APP"

cat > /etc/systemd/system/briefing-voz.service <<UNIT
[Unit]
Description=Briefing - voz (transcrição e fala)
After=network.target
[Service]
User=briefing
Environment=HOME=$DADOS
Environment=VOZ_CACHE=$DADOS/voz-cache
ExecStart=$APP/venv/bin/python $APP/voz/worker.py
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$DADOS
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/systemd/system/briefing-agente.service <<UNIT
[Unit]
Description=Briefing - agente (API)
After=network.target briefing-voz.service
[Service]
User=briefing
EnvironmentFile=/etc/briefing-agente/env
WorkingDirectory=$APP
ExecStart=/usr/bin/node $APP/server.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$DADOS
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable --now briefing-voz briefing-agente >/dev/null 2>&1
systemctl restart briefing-voz briefing-agente
sleep 4
systemctl is-active briefing-voz briefing-agente
curl -s http://127.0.0.1:3350/api/cliente/lumiere-bronze | head -c 80; echo
