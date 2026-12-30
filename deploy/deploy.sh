#!/bin/bash
# 커밋된 코드를 이 PC에서 빌드해 서버의 사이트 파일만 교체한다. PC의 Git Bash에서 실행한다.
# 접속할 서버는 ~/.ssh/config의 이름으로 정한다. nginx 설정은 건드리지 않는다.
set -euo pipefail
HOST=${LOTTO_HOST:-linknamu}
URL=https://lotto.allzyy.com
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "커밋하지 않은 변경이 있습니다. 먼저 커밋하세요."; exit 1; }

node scripts/verify.mjs
npm run build
tar c dist | ssh "$HOST" 'rm -rf ~/lotto/new && mkdir -p ~/lotto/new && tar x -C ~/lotto/new'
ssh "$HOST" 'bash -s' <<'REMOTE'
set -euo pipefail
SITE=/var/www/lotto
cd ~/lotto
test -s new/dist/index.html
chmod -R u=rwX,go=rX new/dist

# 같은 버전을 다시 올릴 때는 백업을 덮어쓰지 않아야 진짜 이전 버전이 남는다.
if ! cmp -s new/dist/index.html "$SITE/index.html"; then
  rm -rf site.prev
  cp -a "$SITE" site.prev
fi

# 새 파일을 먼저 올리고 index.html을 바꾼 다음 옛 파일을 지워야 그 사이 접속해도 깨지지 않는다.
rsync -rt --exclude=/index.html new/dist/ "$SITE/"
rsync -t new/dist/index.html "$SITE/"
rsync -rt --delete --exclude=/.well-known new/dist/ "$SITE/"
rm -rf new
REMOTE

if curl -fsS -m 20 "$URL/" | cmp -s - dist/index.html; then
  echo "=== 배포 완료: $(git log -1 --format='%h %s') ==="
else
  echo "=== 파일은 올렸지만 $URL 에서 새 버전이 확인되지 않습니다 ==="
  echo "이전 버전으로 되돌리기: ssh $HOST 'rsync -a --delete ~/lotto/site.prev/ /var/www/lotto/'"
  exit 1
fi
