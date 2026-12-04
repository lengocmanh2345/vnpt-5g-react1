#!/usr/bin/env bash
# Phục hồi CSDL từ một file sao lưu (GHI ĐÈ dữ liệu hiện tại)
# Dùng: bash database/restore.sh database/backups/vnpt_5g_db_YYYYMMDD_HHMMSS.sql [user]
set -euo pipefail
FILE="${1:?Cần đường dẫn file sao lưu}"
USER_DB="${2:-root}"
mysql -u "$USER_DB" -p --default-character-set=utf8mb4 < "$FILE"
echo "Đã phục hồi từ: $FILE"
