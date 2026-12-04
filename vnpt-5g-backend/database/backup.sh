#!/usr/bin/env bash
# Sao lưu CSDL ra file .sql có ngày giờ trong thư mục database/backups
# Dùng: bash database/backup.sh [user]      (mặc định user = root, sẽ hỏi mật khẩu)
set -euo pipefail
USER_DB="${1:-root}"
THU_MUC="$(dirname "$0")/backups"
mkdir -p "$THU_MUC"
FILE="$THU_MUC/vnpt_5g_db_$(date +%Y%m%d_%H%M%S).sql"
mysqldump -u "$USER_DB" -p --single-transaction --routines --triggers \
  --default-character-set=utf8mb4 --databases vnpt_5g_db > "$FILE"
echo "Đã sao lưu: $FILE"
