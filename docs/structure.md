# 구조 색인

기준: `docs/design/baseline.md`(0001). 현황(크기·부채)은 `docs/map.md`(자동 생성).

## 모듈

| 모듈 | 역할 | 의존 |
|---|---|---|
| `qhud/` | 프롬프트 위·아래 상태 줄: 모델·effort·fallback, git, 컨텍스트 사용률, 5시간/주간/모델별 주간 한도, 캐시 만료 경고 | 호스트 `claude-code`(`$.http`·`$.process`·`$.settings` 포함), 비공개 `/api/oauth/usage` |
| `pinboard/` | `/pin` 고정 메모, 새 메모를 대화에 즉시 전달, `!!` 는 턴 중단 후 전달, 폴더별 보관 | 호스트 `claude-code`(`$.session.append`·`$.turn.abort`·`$.store`) |
| `agent-flow/` | `/aflow` pane: 메인·서브에이전트 상태·모델·토큰·멈춤 신호·diff, 실행 기록 통계 | 호스트 `claude-code`(`$.agent.list`·`$.store`) |
| `qcompact/` | 입력창 위 [Compact] 버튼: 두 번 눌러(5초 안) 호스트 내장 `/compact` 실행 | 호스트 `claude-code`(`$.command.run`·`$.ui.toast`) |
| `todo-mark/` | 응답에서 `▶ **할 일:** ` 로 시작하는 줄을 터미널에서 색칠(색은 `userConfig` `color`) | 호스트 `claude-code`(`ui.render` `AssistantMessage`) |
| `scripts/` | 저장소 도구: `check.sh`(버전 일치 + validate + test), 설치기 `install.sh`+`install-lib.sh`·`install.ps1`+`install-lib.ps1`(진입 파일 + lib 짝). `bump-version.mjs` 는 계획만 | `claude`·`node` CLI, `.claude-plugin/marketplace.json`, 각 `plugin.json` |

저장소 단위 파일: `.claude-plugin/marketplace.json`(플러그인 목록·버전), `VERSION`(묶음 버전), `CHANGELOG.md`, `README.md`·`README.ko.md`, `.github/workflows/`(ci·release·mirror-gitlab).

## 의존 방향

- 플러그인 5개는 서로 의존하지 않는다(todo-mark 는 atom 이 없어 `types/` 없음). 각 플러그인 안: `hooks/register.tsx` → `hooks/*.ts`(순수) → `types/index.d.ts`. `claude-code` 는 `register.tsx` 만 import.
- `scripts/`·CI → `marketplace.json`·`plugin.json`(읽기만). 플러그인 → `scripts/` 의존 없음.
- 의도된 복사본(import 아님, 손으로 동기화): 1쌍 — `modelName`+`FAMILIES`·`title`(`model.ts` 2행~`modelName` 끝) agent-flow ↔ qhud. `scripts/check.sh` 의 `copies` 단계가 항상 검사한다.
