# my-mods (한국어 안내)

Claude Code 모드(함수 훅 플러그인) 5개입니다. **Claude Code 2.1.287 이상**이 필요합니다. 화면에 표시되는 문구는 모두 영어입니다.

---

## 명령어 한눈에 보기

| 명령 | 예시 | 동작 |
|---|---|---|
| `/pin <메모>` | `/pin 렌더 끝나면 드라이브에 올리기` | 메모 고정 후 Claude에게 전달 |
| `/pin ! <메모>` | `/pin ! 배포 전에 .env 키 확인` | 위와 같고 중요 표시(빨간 ★) |
| `/pin !! <메모>` | `/pin !! 멈추고 기존 API 유지해` | Claude의 작업을 끊고 바로 전달 |
| `/pin done N` / `/pin undo N` | `/pin done 2` | 2번 완료 / 되돌리기 |
| `/pin rm N` | `/pin rm 1` | 1번 삭제 |
| `/pin clear` | `/pin clear` | 완료된 메모 모두 삭제 |
| `/pin list` | `/pin list` | 목록 출력 |
| `/pin` | `/pin` | 보드 접기/펼치기 |
| `/aflow` | `/aflow` | AFlow 패널 열기(메인·서브에이전트의 모델, 토큰, 호출 수, 지금 하는 일, diff) |
| `/aflow text` | `/aflow text` | 에이전트 트리를 텍스트로 출력 |
| `/aflow stats [일수]` | `/aflow stats 30` | 기록된 서브에이전트 실행을 에이전트·모델별로 합산(기본 7일) |
| `/qhud-usage` | `/qhud-usage` | 사용량 엔드포인트를 바로 조회해 응답 출력 |

---

## 1. 설명

### qhud — 세션 상태 한눈에 보기 (이전 이름 tcw)

프롬프트 아래에 2줄로 표시합니다(`qhud.layout`: `bottom`, 기본값). `band`로 바꾸면 프롬프트 위에 표시합니다. 앞에 플러그인 이름이 붙지 않습니다.

```
Opus 5.5 · high · ⤷ Sonnet › Haiku   ⎇ main ↑2 ~3   67%
0% (2d 11h)  |  98% (2h16m)  |  82% (2d 12h)
```

한 줄로 보고 싶으면 `qhud.layout`을 `compact`로 바꾸세요. 같은 내용을 프롬프트 아래 한 줄에 `bottom`과 같은 색으로, 접두 없이 보여줍니다.

| 항목 | 뜻 |
|---|---|
| `Opus 5.5` | 현재 모델(1M 컨텍스트 버전은 `(1M)`), `/model`로 바꾸면 따라 바뀜 |
| `high` | 마지막 응답의 추론 강도(`low` / `medium` / `high` / `xhigh` / `max`, `--effort`·`/effort`로 설정). 첫 응답 전에는 settings에 그 모델용으로 적힌 `effortLevel`(`{ "claude-opus-5-5": { "effortLevel": "high" } }`), 없으면 맨 위 `effortLevel` |
| `⤷ Sonnet › Haiku` | settings.json의 `fallbackModel`에 적힌 폴백 체인. 폴백 모델이 응답하는 동안은 `⤷ now Sonnet 4.5`. 명령줄 `--fallback-model`로만 준 체인은 모드가 읽을 수 없어서, 폴백이 실제로 응답할 때만 보임 |
| `⎇ main ↑2 ~3` | git 상태: 브랜치(분리된 HEAD는 `@1a2b3c4`), `↑` 푸시할 커밋, `↓` 받아올 커밋, `+` 스테이징됨, `~` 수정됨, `?` 추적 안 됨, `!` 충돌. 깨끗하면 `✓`. 저장소가 아니면 생략 |
| `67%` | 컨텍스트 사용률. 첫 응답 전에는 `-%`. 막대는 50% 넘으면 노랑, 80% 넘으면 빨강 |
| `98% (2h16m)` · `82% (2d 12h)` | 5시간·주간(전체 모델) 사용 한도의 남은 비율과 리셋까지 남은 시간. 50% 미만 노랑, 20% 미만 빨강. 구독 계정만 표시 |
| `0% (2d 11h)` | `/usage`처럼 모델별 주간 한도(이름 없이 맨 앞). 계정에 별도 한도가 있는 모델만 표시. 계정 사용량 엔드포인트를 최대 5분마다 읽음(토큰 사용 없음). `qhud.plan` = `false`로 끔. `/qhud-usage`로 즉시 조회해 응답 확인 |

15초마다, 그리고 응답이 올 때마다 갱신합니다. 화면에는 없지만 프롬프트 캐시 만료 5분 전(5분짜리 캐시는 1분 전)에 알림을 한 번 띄웁니다. 엔진이 이미 가진 수치만 읽으므로 **토큰을 쓰지 않습니다**.

### pinboard — 프롬프트 위 고정 메모

`/pin <메모>`로 프롬프트 바로 위 작은 보드에 메모를 고정합니다. 대화가 아무리 길어져도 밀려나지 않습니다. 메모 앞에 `!`를 붙이면 중요 표시(빨간색, ★)가 되고, `!!`를 붙이면 Claude의 작업을 끊고 바로 읽게 합니다(아래 참고). 줄마다 `[✓]`로 완료 처리(취소선, `[↺]`로 되돌리기)하고, 오른쪽 `[×]`로 지웁니다. 폴더별로 저장되어 같은 폴더에서 새 세션을 열면 그대로 남아 있습니다. 세션은 보드가 머리줄(`N pins [Show]`)만 남기고 접힌 채로 시작하고, 메모를 추가해도 펼쳐지지 않습니다. 줄을 보려면 `[Show]`를 누르거나 `/pin`을 입력하세요. 펼친 채로 시작하려면 `/config`에서 `pinboard.showBoard`를 켭니다.

새로 고정한 메모는 **Claude에게 즉시 전달**되고, `/pin`은 Claude가 작업 중이어도 바로 실행됩니다.

- Claude가 쉬고 있을 때: 메모가 사용자 프롬프트(`📌 Pin #1: …`)로 들어가 Claude가 바로 작업을 시작합니다.
- Claude가 작업 중일 때: 메모가 사용자 메시지로 대화에 추가되어 다음 단계(지금 쓰는 응답이나 도구 실행이 끝난 직후)에 읽힙니다. 작업 중에 메시지를 입력해 보낼 때와 같은 시점입니다. 다음 단계 전에 턴이 끝나면 후속 프롬프트(`📌 Pinned while you were working: …`)로 전달됩니다.
- Claude가 작업 중일 때 `/pin !! <메모>`: 진행 중인 턴을 끊고 메모를 바로 프롬프트(`📌 Pin #1 (urgent — I stopped your turn for this): …`)로 보냅니다. 방향을 당장 바꿀 때 씁니다. 쓰던 응답이나 실행 중이던 도구는 중간에 끊기고, Claude는 메모를 읽은 뒤 작업을 이어갑니다.

`pinboard.deliver` = `false`로 끌 수 있습니다.

보드에는 Claude가 작업 중이든 쉬고 있든 Enter로 보낸 프롬프트도 메모 아래에 나열됩니다. 흐리게 `»`로 표시되고, 메모와 따로 번호가 매겨지며, 줄마다 `[×]` 버튼이 있습니다. 각 줄은 대화창에도 흐린 `» #N` 표시 줄을 남기며, 보드에서 줄의 글자를 클릭하면 그 표시로 대화가 스크롤됩니다(`[×]`는 그대로 삭제). 표시가 사라졌으면(예: 전체 화면이 아닐 때 compact 이후) 해당 턴이 더는 보이지 않는다는 토스트가 뜨고 줄은 유지됩니다. 최신 턴으로 돌아가려면 Claude Code 자체의 `Jump to bottom (ctrl+End)`를 쓰세요. 제어 문자만 있는 프롬프트는 나열되지 않습니다. 줄에는 평소 첫 줄만 보이고, 내용이 더 있으면 `[+]` 버튼(펼치면 `[-]`)으로 보드에서 전문을 볼 수 있습니다(최대 20줄, 줄당 200자). 슬래시 명령(`/pin` 포함), 알림, 플러그인이 보낸 프롬프트는 나열되지 않습니다. 프롬프트는 그대로 Claude에게 전달되고 이 목록을 다시 보내지는 않습니다. 세션 안에서만 유지되며(폴더에 저장되지 않고 세션이 끝나면 사라짐, 최근 20개) 기본으로 켜져 있습니다. `/config`에서 `pinboard.capture` = `false`로 끌 수 있습니다.

| 명령 | 동작 |
|---|---|
| `/pin <메모>`, `/pin ! <메모>` | 메모 고정(`!`는 중요) 후 Claude에게 전달 |
| `/pin !! <메모>` | 중요 표시로 고정하고, Claude의 작업을 끊고 바로 전달 |
| `/pin done N`, `/pin undo N` | N번 완료 / 되돌리기 |
| `/pin rm N` | N번 삭제(`[×]`와 같음) |
| `/pin clear` | 완료된 메모 일괄 삭제 |
| `/pin list` | 목록 출력 |
| `/pin` | 보드 접기/펼치기 |

### agent-flow — 메인 에이전트와 서브에이전트를 한 패널에

서브에이전트가 생기면 프롬프트 위에 `main + N agents · R running · W waiting [Show]`(머리줄은 자홍 굵게) 한 줄 띠가 pin 메모 줄처럼 접힌 채 나타납니다. `[Show]`/`[Hide]`로 펼치면 main과 서브에이전트가 한 줄씩 보입니다(각 행에 패널과 같은 `[+]`·`[sub_Diff]`·`[main_Diff]` 버튼이 있고 Diff 버튼은 파일을 고친 에이전트에만 나타납니다. 누르면 `/aflow` 패널이 열려 그 행의 상세나 diff를 보여 주고, 같은 버튼을 다시 누르면(패널이 그 버튼이 연 화면을 보이는 중일 때) 패널을 닫습니다. 띠 자체는 에이전트당 한 줄 그대로입니다). `/config`의 `agent-flow.band`로 띠를 끄거나 `agent-flow.showFlow`로 펼친 채 시작할 수 있습니다.

`/aflow`로 패널을 엽니다(이제 자동으로 열리지 않으며, 자동으로 열려면 `/config`의 `agent-flow.autoOpen`을 켭니다). 세션의 메인 에이전트와 모든 서브에이전트, 상세와 diff가 보입니다.

```
AFlow · main + 2 agents · 2 running · 0 waiting
● main  Fable 5.1  running  38.2k tok  ×14  ✎3  [main_Diff] [+]  Agent Fix the parser 41s
├ ● Explore "Summarize src/greet.js"  Haiku 4.5  2s 14:02–14:02  4.1k tok  ×3  ✎0  [+]
└ ● implementer "Fix the parser"  Fable 5.1  41s 14:02–  22.7k tok  ×9  ✎2  [sub_Diff] [+]  Bash npm test 3m20s  ⚠ slow 3m20s
▸ unlisted loops (1)
last: implementer · Edit src/parser.ts
```

| 부분 | 의미 |
|---|---|
| `●` | 노랑 작업 중(첫 요청부터 실행이 끝날 때까지, 메인이 메시지로 다시 깨우면 다시 노랑), 초록 완료, 빨강 실패·중단, 회색 대기. 머리줄의 `running`에는 턴 중인 main도 포함 |
| `Explore "Summarize …"` | 서브에이전트 종류와 작업. 다른 에이전트가 띄운 것은 그 아래로 들여씁니다 |
| `Fable 5.1` | 실행 모델. Fable은 별도 주간 한도를 쓰므로 자주색으로 강조 |
| `41s` | 실행 시간 |
| `14:02–14:04` | 서브에이전트 행에만, 실행 시간 바로 뒤에 시작·끝 시각(로컬 24시간제). 실행 중이면 `14:02–`. 띠·패널·`/aflow text` 모두 같고 설정은 없습니다 |
| `22.7k tok` | 쓴 토큰(입력·캐시 쓰기·출력, 캐시 읽기 제외) |
| `×9` | 도구 호출 횟수 |
| `✎2` | 만들거나 고친 파일 수 |
| `Bash npm test 38s` | 지금 실행 중인 도구와 경과 시간(여러 개면 `+1`처럼 표시) |
| `⚠ slow 3m20s` | 도구 호출이 기준 시간을 넘음: 일반 60초, Bash·PowerShell 3분. 넘으면 노랑, 3배를 넘으면 빨강. 원래 기다리는 도구(Agent, Monitor, AskUserQuestion 등)는 slow로 치지 않고 흐리게 표시 |
| `thinking 1m10s` | 도구 호출 없이 모델 응답이 15초 이상 진행 중. 오래 생각하는 중이지 멈춘 게 아님 |
| `⚠ silent 2m05s` | 작업 중인 에이전트가 도구 호출도, 진행 중인 모델 응답도 없이 2분이 지남(6분 넘으면 빨강) |
| `[+]` | 모델, 작업 프롬프트 앞부분, 최근 도구 호출 5개와 걸린 시간 펼쳐 보기 |
| `[main_Diff]` / `[sub_Diff]` | 그 에이전트의 수정 내역을 하나씩 보기 |
| `▸ unlisted loops (N)` | 엔진의 에이전트 목록에 없는 루프(워크플로 에이전트, 압축 같은 엔진 내부 작업). 접혀 있고 클릭하면 펼침 |
| `last:` | 마지막으로 일어난 일 |

패널은 이번 세션의 에이전트만 보여 주고, `/aflow stats` 기록은 세션을 넘어 유지됩니다. 엔진이 가진 정보만 읽어서 토큰을 쓰지 않습니다. `/aflow text`는 같은 트리를 텍스트로 출력하고, 패널을 그릴 수 없는 환경(`-p` 실행, 에디터 확장)에서는 `/aflow`가 자동으로 텍스트로 출력합니다.

### qcompact — 프롬프트 위 Compact 버튼

프롬프트 위에 `[Compact]` 버튼(청록 굵게)이 항상 보입니다. 한 번 누르면 `[Compact?]`(노랑 굵게)로 바뀌고, 5초 안에 다시 누르면 Claude Code 내장 `/compact`를 실행합니다(모델을 따로 부르지 않습니다). 5초가 지나면 `[Compact]`로 돌아갑니다. 압축 중에는 `[Compacting…]`(흐리게)으로 표시되고 그동안의 클릭은 무시됩니다. 설정도 명령도 없습니다.

아이디어는 effortless(HeyCubit)에서 얻었으며 코드는 복사하지 않았습니다. (Idea from effortless (HeyCubit).)

### todo-mark — 할 일 줄 색칠

`▶ **할 일:** ` 로 시작하는 줄(Claude Orchestration v0.43.0+ 가 사용자가 직접 할 일을 적을 때 쓰는 표시)을 터미널에서 색칠합니다. `- ▶ **할 일:** …` 처럼 목록 기호(`-`·`*`·`+`·`1.`·`1)`)와 공백 한 칸이 앞에 온 줄도 기호째 색칠합니다. 코드 블록 안, 들여쓴 하위 목록 줄, 인용, 다른 줄은 그대로입니다. 아래에 들여쓴 줄(하위 목록·이어지는 줄)이 딸린 목록 할 일 줄도 목록 중첩이 풀리지 않도록 칠하지 않습니다. 화면만 바뀌며 저장된 메시지와 `/copy` 는 원문 그대로이고, 세션을 재개해도 색이 유지됩니다. 데스크톱 앱·VS Code 등 터미널이 아닌 화면은 바꾸지 않습니다. 설정 `todo-mark.color`(기본 `error`, 테마의 빨강)에는 `claude` 같은 테마 키나 `#ff0000` 같은 값을 쓸 수 있습니다. 설치하면 바로 켜지며 끄려면 `/plugin` 을 씁니다. Claude Code 2.1.346 에서 확인했습니다.

---

## 2. 설치

### 설치 스크립트 (권장)

릴리스를 받아 압축을 풀고, 그 안의 스크립트를 실행합니다. 비공개 저장소라서 `gh auth login` 또는 `GITHUB_TOKEN`(이 저장소 하나, Contents: Read-only 권한의 fine-grained 토큰)이 필요합니다.

```bash
# macOS / Linux / WSL
gh release download --repo gloriouslegacy/claude-mods --pattern 'my-mods-*.zip' --pattern SHA256SUMS.txt
unzip my-mods-*.zip && sh my-mods/install.sh
```

```powershell
# Windows
gh release download --repo gloriouslegacy/claude-mods --pattern 'my-mods-*.zip' --pattern SHA256SUMS.txt
Expand-Archive my-mods-*.zip -DestinationPath .
powershell -ExecutionPolicy Bypass -File .\my-mods\install.ps1
```

압축을 푼 릴리스 안에서 실행하면 그 번들을 그대로 설치합니다(다운로드·체크섬 단계 없음). 스크립트만 따로 실행하면(`gh` 로그인 또는 `GITHUB_TOKEN` 필요) 최신 릴리스를 받아 `SHA256SUMS.txt`와 대조한 뒤 설치합니다. 플러그인 5개를 user 범위로 설치하고, 파일은 `${CLAUDE_CONFIG_DIR:-~/.claude}/claude-mods`(Windows는 `%USERPROFILE%\.claude\claude-mods`)에 두며, 그 폴더로 `my-mods` marketplace를 등록합니다. WSL은 Windows와 `~/.claude`가 따로이므로 쓰는 환경마다 각각 설치해야 합니다.

릴리스의 `my-mods/` 루트에는 설치기 파일이 네 개 있습니다: `install.sh` + `install-lib.sh`, `install.ps1` + `install-lib.ps1`. 짝을 같은 폴더에 함께 두세요. 진입 파일이 lib를 같은 폴더, 번들, 설치 폴더의 `current` / `previous` 순으로 찾습니다.

`~/.claude`를 dotfiles 등으로 PC 간에 동기화하면 설치 폴더(번들)도 함께 딸려 갑니다. marketplace 경로가 절대 경로라 다른 PC에서는 깨지므로, PC마다 설치하고 `claude-mods`는 동기화에서 빼는 것을 권합니다.

| 옵션 (bash / PowerShell) | 동작 |
|---|---|
| `--plugins qhud,pinboard` / `-Plugins qhud,pinboard` | 일부만 설치(기본: 5개 전부) |
| `--version v1.0.0` / `-Version v1.0.0` | 특정 버전 설치(기본: 최신) |
| `--zip <파일>` `--sums <파일>` / `-Zip <파일>` `-Sums <파일>` | 이미 받은 zip으로 설치. `SHA256SUMS.txt`가 zip 옆에 있어야 하며, 다른 위치면 `--sums` 지정 |
| `--dir <경로>` / `-Dir <경로>` | 설치 폴더 변경(홈 폴더·드라이브 루트·Claude 설정 폴더 자체는 거부) |
| `--rollback` / `-Rollback` | 바로 전 설치로 되돌리기 |
| `--uninstall` / `-Uninstall` | 플러그인, marketplace, 설치 폴더 제거. 고정 메모·실행 기록(데이터)은 남고 `/config` 설정값은 지워짐 |
| `--dry-run` / `-DryRun` | 할 일만 출력하고 아무것도 바꾸지 않음 |

### 수동 설치

릴리스 압축을 계속 둘 폴더(예: `C:\Users\<이름>`, `~`)에 풉니다. 맨 위에 `my-mods/` 폴더가 생기며, 아래 명령은 그 `my-mods/` 폴더 안에서 실행합니다.

```bash
claude plugin marketplace add ./
claude plugin install qhud@my-mods --scope user
claude plugin install pinboard@my-mods --scope user
claude plugin install agent-flow@my-mods --scope user
claude plugin install qcompact@my-mods --scope user
claude plugin install todo-mark@my-mods --scope user
```

- `--scope user`로 설치하면 모든 프로젝트, 터미널, 데스크톱 앱 Code 탭에서 로드됩니다. 필요한 것만 설치해도 됩니다.
- 설치할 때 "option not yet set" 안내가 나와도 기본값으로 동작합니다. 처음부터 지정하려면 qhud 설치에 `--config ttl=1h`(qhud의 키)를 붙이세요. 예: `claude plugin install qhud@my-mods --scope user --config ttl=1h`
- 플러그인은 이 폴더에서 바로 읽힙니다. **폴더를 옮기거나 지우지 마세요.** 파일을 고친 뒤에는 `/reload-plugins`를 실행하면 반영됩니다.

다른 로드 방법:

```bash
# 이번 한 세션만
claude --plugin-dir ./qhud --plugin-dir ./pinboard --plugin-dir ./agent-flow --plugin-dir ./qcompact --plugin-dir ./todo-mark
```

```json
// ~/.claude/settings.json — 항상 로드(절대 경로, Windows는 ";", macOS·Linux는 ":"로 구분)
{ "env": { "CLAUDE_CODE_PLUGIN_DIRS": "C:\\Users\\<이름>\\my-mods\\qhud;C:\\Users\\<이름>\\my-mods\\pinboard" } }
```

업데이트: 설치 스크립트를 같은 명령으로 다시 실행하고 `/reload-plugins`를 실행합니다(새 세션을 열어도 됩니다). `/config`에서 바꾼 설정은 유지됩니다. (수동 설치: 새 버전을 같은 폴더에 덮어 풀고 `claude plugin marketplace update my-mods`와 `/reload-plugins`를 실행합니다.)

**tcw**를 쓰던 버전에서 올리는 경우: 이름이 **qhud**로 바뀌었습니다. [docs/migration/RENAME_TCW_TO_QHUD.md](docs/migration/RENAME_TCW_TO_QHUD.md)를 따라 옮기세요(설정은 `qhud` 항목에 다시 넣어야 합니다).

제거: 스크립트를 `--uninstall`(Windows는 `-Uninstall`)로 실행합니다. (수동 설치: `claude plugin uninstall <이름>@my-mods`)

blast-radius, replay-theater, change-tutor(v2.0.0에서 제거)는 이 묶음에서 빠졌습니다. 예전에 설치했다면 `claude plugin uninstall blast-radius@my-mods`, `claude plugin uninstall replay-theater@my-mods`, `claude plugin uninstall change-tutor@my-mods --scope user`로 지우세요. change-tutor는 [docs/migration/REMOVE_CHANGE_TUTOR.md](docs/migration/REMOVE_CHANGE_TUTOR.md)를 보세요.

---

## 3. 사용법

### qhud

할 일이 없습니다. 세션을 시작하면 자동으로 표시됩니다. 폴백 체인을 항상 보이게 하려면 `~/.claude/settings.json`에 `{ "fallbackModel": ["sonnet", "haiku"] }`처럼 적어 두세요.

| 설정(`/config`) | 값 | 기본값 |
|---|---|---|
| `qhud.layout` | `bottom`(프롬프트 아래 2줄), `band`(프롬프트 위 2줄), `compact`(프롬프트 아래 색 있는 한 줄) | `bottom` |
| `qhud.style` | `plain`, `chip`(줄마다 음영 배경), `box`(둥근 테두리, 2줄 더 차지). band일 때만 적용 | `plain` |
| `qhud.model` | `true`, `false` — 모델·추론 강도·폴백 체인 표시 여부 | `true` |
| `qhud.weather` | `true`, `false` — `67%`(컨텍스트 사용률) 표시 여부 | `true` |
| `qhud.plan` | `true`, `false` — 모델별 주간 한도 표시 여부(5분마다 조회, 토큰 없음) | `true` |
| `qhud.git` | `true`, `false` — git 상태 표시 여부(갱신마다 `git status` 실행, 토큰 없음) | `true` |
| `qhud.alert` | `true`, `false` — 한도 임박 알림: 5h·7d·모델별 주간·spend 창의 남은 양이 문턱 이하가 되면 토스트를 띄우고, 메인 Claude(서브에이전트 제외)에게 다음 도구 호출 결과나 프롬프트에 한 줄 알림을 붙임. 창·리셋 주기당 한 번 | `true` |
| `qhud.alertLeft` | 5h·spend 창의 알림 문턱(남은 %), 1~50(범위 밖이면 5). 최대 15초 늦을 수 있음 | `5` |
| `qhud.alertLeftWeekly` | 7d·모델별 주간 창의 알림 문턱(남은 %), 1~50(범위 밖이면 2) | `2` |
| `qhud.autoResume` | `true`, `false` — 메인 Claude를 막는 창(5h, 7d, 메인 모델의 주간)의 리셋 60초 뒤에 이어하기 프롬프트를 한 번 자동 제출하고, 메인 알림에 재개 예약 안내를 덧붙임. 창을 실제로 다 쓰거나(100%) 그 창에 한도 임박 알림을 보냈을 때 예약하므로, 100%가 되기 전에 Claude가 스스로 멈춰도 재개됨(`qhud.alert` 를 끄면 실제 100%일 때만 예약). 다 쓴 창이 있으면 그 창의 리셋이 우선이고, 일찍 끝나는 창이 소진되면 더 늦은 예약을 앞당겨 다시 걸되 직접 프롬프트로 취소한 시각은 다시 걸지 않음. 백업 재개: 첫 재개 뒤 리셋 +5분까지 메인 턴이 시작되지 않았고 메인이 쉬고 있으면 같은 프롬프트를 한 번 더 제출하며, 직접 프롬프트나 `autoResume` 끄기는 둘 다 취소함. 취소는 사람이 보낸 프롬프트만 하고, 작업 완료 알림처럼 Claude Code가 스스로 넣는 프롬프트는 취소하지 않음. 직접 프롬프트로 걸린 재개가 취소되면 취소된 시각을 토스트로 띄우고 메인 Claude에게도 알림. 재개가 예약된 동안 한도 줄 끝에 `↻ HH:MM` 이 붙음. 예약할 때 토스트를 띄우고, 이미 지난 리셋 시각과 8일 넘게 남은 리셋은 예약하지 않음. 끄려면 `/config` → `autoResume` 끄기. 리셋 시각까지 Claude Code가 켜져 있어야 함. 권한 우회 모드에서는 사람 없이 도구까지 실행됨. 재개 프롬프트는 `docs/mem.md` 가 있으면 먼저 읽으라고 함 | `true` |
| `qhud.ttl` | `1h`, `5m` — 캐시 만료 알림의 기준 시간 | `1h` |

`/qhud-usage`는 계정 사용량 엔드포인트를 바로 읽어 응답 내용을 출력합니다. 모델별 한도가 이상하거나 보이지 않을 때 쓰세요.

### pinboard

- **`/pin <메모>`**는 Claude가 작업 중일 때도 언제든 입력할 수 있습니다. `/pin ! <메모>`는 중요 표시, `/pin !! <메모>`는 작업을 끊고 바로 읽게 합니다. 나머지 명령은 1장의 표를 보세요.
- 줄의 `[✓]` / `[↺]` / `[×]`를 클릭하거나, `ctrl+x tab`으로 보드에 포커스를 준 뒤 버튼으로 이동합니다. `[Hide]` / `[Show]`로 보드를 머리줄만 남기고 접습니다. 보드는 접힌 채로 시작하며(`pinboard.showBoard`가 켜져 있으면 펼친 채) `[Show]`/`[Hide]`와 `/pin`으로만 바뀝니다. 새 메모를 추가해도 펼쳐지지 않습니다.
- 새 메모는 Claude에게 즉시 전달됩니다. 쉬고 있으면 프롬프트로 보내져 바로 작업을 시작하고, 작업 중이면 다음 단계에서 읽힙니다(그 전에 턴이 끝나면 후속 프롬프트로 전달). 완료나 삭제는 전달하지 않습니다.
- 메모는 폴더별로 최근 50개까지 저장되고, 같은 폴더에서 새 세션을 열면 다시 나타납니다.
- 작업 중이든 쉬고 있든 Enter로 보낸 프롬프트는 메모 아래에 흐린 `»` 표시로 나열되고, 메모와 따로 번호가 매겨지며 줄마다 `[×]`(긴 프롬프트는 펼치기·접기 `[+]`/`[-]`도)가 있습니다. 머리줄은 `N pins · » M`로 표시됩니다. `/pin`(접기)은 이 줄도 숨기고, 새 프롬프트가 생겨도 접힌 보드는 펼쳐지지 않습니다. `/pin done/undo/rm N`과 `/pin clear`는 메모에만 적용됩니다. 세션 동안만 유지되며(최근 20개, 최대 20줄·줄당 200자) 폴더에는 저장되지 않습니다. 프롬프트에 붙여넣은 내용(예: 토큰)도 `[×]`로 지우거나 세션이 끝날 때까지 보드에 보입니다.

| 설정(`/config`) | 값 | 기본값 |
|---|---|---|
| `pinboard.deliver` | `true`, `false` — 새 메모를 Claude에게 전달 | `true` |
| `pinboard.capture` | `true`, `false` — 입력한 프롬프트를 메모 아래에 나열(`/config` 제목: `List what you type`) | `true` |
| `pinboard.showBoard` | `true`, `false` — 세션을 펼친 보드로 시작. 끄면 머리줄만 남기고 접힌 채 시작(`/config` 제목: `Show the board at start`) | `false` |

### agent-flow

- 프롬프트 위 띠(`agent-flow.band`, 기본 켜짐)는 접힌 채 시작하고, `agent-flow.showFlow`(기본 꺼짐)를 켜면 펼친 채 시작합니다. 첫 세션 시작에만 적용되며 resume·compact·clear로는 고른 상태가 유지됩니다.
- `agent-flow.autoOpen`을 켜면 Claude Code를 실행한 뒤 첫 세션이 시작될 때 패널이 한 번 열립니다. 2.4.0부터 기본값이 꺼짐이며, 이미 값을 저장한 사용자는 그대로입니다. 예전처럼 쓰려면 `/config`에서 켜세요. resume·compact로는 다시 열리지 않고, 이미 열려 있으면 그대로 둡니다. 패널을 그릴 수 없는 환경에서는 `/aflow text`를 쓰라는 토스트가 한 번 나옵니다. 언제든 **`/aflow`**로 열 수 있습니다.
- 줄의 `[+]`를 누르면 모델, 작업 프롬프트, 최근 도구 호출이 펼쳐지고, `▸ unlisted loops`를 누르면 목록에 없는 루프가 펼쳐집니다.
- `[main_Diff]` / `[sub_Diff]`를 클릭하거나, `ctrl+x tab`으로 패널에 포커스를 준 뒤 이동합니다. diff 화면에서 `h` / `l` 이전·다음 변경, `v` 펼치기·접기, `b` 흐름 화면으로 돌아가기.
- 새 세션은 빈 화면에서 시작합니다.
- 서브에이전트 실행이 끝날 때마다 기록합니다(에이전트, 모델, 토큰, 시간, 호출 수, 수정 수. 세션을 넘어 최근 3000건). **`/aflow stats [일수]`**로 많이 쓴 순서대로 합산해 봅니다.

```
Subagent runs, last 7 days: 42 runs, 1.85M tokens (cache reads left out)
agent        model      runs    tokens  share  tok/run  time/run  calls  edits
implementer  Fable 5.1    12    980.0k    53%    81.7k     1m46s    180     41
reviewer     Sonnet 5.5   15    610.0k    33%    40.7k       28s     90      0
runner       Haiku 5.5    15    260.0k    14%    17.3k       43s    120      0
```

어떤 에이전트를 더 싼 모델로 내릴지 정할 때 씁니다.

| 설정(`/config`) | 값 | 기본값 |
|---|---|---|
| `agent-flow.slowSeconds` | 도구 호출을 ⚠ slow로 표시할 초 | `60` |
| `agent-flow.slowShellSeconds` | Bash·PowerShell용 같은 기준 | `180` |
| `agent-flow.silentSeconds` | 작업 중 에이전트를 ⚠ silent로 표시할 초 | `120` |
| `agent-flow.band` | `true`, `false` — 프롬프트 위에 flow 띠 표시 | `true` |
| `agent-flow.showFlow` | `true`, `false` — 시작할 때 flow를 펼쳐 표시(첫 세션 시작에만) | `false` |
| `agent-flow.autoOpen` | `true`, `false` — 세션 시작 때 패널 열기(Claude Code 실행당 한 번) | `false` |
| `agent-flow.log` | `true`, `false` — 서브에이전트 실행 기록(stats용) | `true` |

---

## 확인

```bash
claude plugin validate ./<모드>
claude plugin test ./<모드>
```

## 라이선스

MIT. [LICENSE](LICENSE) 를 보세요.
