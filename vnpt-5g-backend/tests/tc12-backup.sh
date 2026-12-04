#!/usr/bin/env bash
# TC12 – Sao lưu và phục hồi: sao lưu → giả lập mất dữ liệu → phục hồi → so sánh số bản ghi
# Dùng: MYSQL_PWD=matkhauroot bash tests/tc12-backup.sh   (bỏ MYSQL_PWD nếu root không có mật khẩu)
set -euo pipefail
U="${MYSQL_USER:-root}"
DB=vnpt_5g_db
FILE="$(mktemp -t tc12_XXXX.sql)"
q() { mysql -u "$U" --default-character-set=utf8mb4 -N -B "$DB" -e "$1"; }
dem() { q "SELECT CONCAT((SELECT COUNT(*) FROM users),'/',(SELECT COUNT(*) FROM service_requests),'/',(SELECT COUNT(*) FROM request_logs),'/',(SELECT COUNT(*) FROM chat_messages))"; }

TRUOC=$(dem)
echo "1. Số bản ghi trước (users/requests/logs/chat): $TRUOC"
mysqldump -u "$U" --single-transaction --routines --triggers --default-character-set=utf8mb4 --databases "$DB" > "$FILE"
echo "2. Đã sao lưu ra $FILE ($(wc -c < "$FILE") byte)"

q "SET FOREIGN_KEY_CHECKS=0; DELETE FROM request_logs; DELETE FROM chat_messages; DELETE FROM service_requests WHERE id > 4; SET FOREIGN_KEY_CHECKS=1;"
echo "3. Giả lập sự cố mất dữ liệu, còn lại: $(dem)"

mysql -u "$U" --default-character-set=utf8mb4 < "$FILE"
SAU=$(dem)
echo "4. Sau khi phục hồi: $SAU"

TEN=$(q "SELECT name FROM service_packages WHERE id = 1")
echo "5. Kiểm tra tiếng Việt sau phục hồi: $TEN"
rm -f "$FILE"
if [ "$TRUOC" = "$SAU" ]; then echo "TC12: ĐẠT"; else echo "TC12: KHÔNG ĐẠT"; exit 1; fi
