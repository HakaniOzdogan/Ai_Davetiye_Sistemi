#!/bin/bash
# AGENT_RUNBOOK.md §3 — Hızlı Sağlık Kontrolü (30 saniye)

PASS=0; FAIL=0

check() {
  local name=$1; local cmd=$2; local expected=$3
  result=$(eval "$cmd" 2>/dev/null)
  if echo "$result" | grep -q "$expected"; then
    echo "✓ $name"
    PASS=$((PASS+1))
  else
    echo "✗ $name — beklenen: '$expected', alınan: '$result'"
    FAIL=$((FAIL+1))
  fi
}

check "PostgreSQL"  "pg_isready -h localhost -p 5432 -U davetiyeai"  "accepting"
check "Redis"       "redis-cli ping"                                   "PONG"
check "MinIO"       "curl -s -o /dev/null -w '%{http_code}' http://localhost:9000/minio/health/live" "200"
check "Ollama"      "curl -s http://localhost:11434/api/tags"          "models"
check "API"         "curl -s http://localhost:4000/api/v1/health"      "\"status\":\"ok\""
check "Frontend"    "curl -s -o /dev/null -w '%{http_code}' http://localhost:3000" "200"

echo "─────────────────────"
echo "Sonuç: $PASS başarılı, $FAIL başarısız"
[ $FAIL -eq 0 ] && echo "Sistem hazır." || echo "Düzeltme gerekiyor."
