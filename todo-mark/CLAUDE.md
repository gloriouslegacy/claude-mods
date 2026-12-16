# todo-mark/
역할: 어시스턴트 응답에서 `▶ **할 일:** ` 로 시작하는 줄(맨 앞, 또는 맨 앞 목록 기호 `-`·`*`·`+`·`1.`·`1)` + 공백 한 칸 뒤)을 색칠하는 판정·표시·색 설정이 바뀔 때 수정된다
공개 진입점: `hooks/hooks.json` → `register.tsx` 의 `register` · 렌더 `AssistantMessage` · `userConfig` 키 `color`(기본 `error`) · 슬래시 명령·`$.store` 없음
의존: 들어오는 것 없음(호스트가 로드) · 나가는 것 `claude-code`(register.tsx 만; `$.ui.resolve` 의 `Box`·`Text`·`Markdown`) · 금지: 다른 플러그인 import, 순수 모듈의 `claude-code` import
| 파일 | 역할 |
|---|---|
| hooks/register.tsx | 훅 등록과 트리(호스트 API 는 여기만) |
| hooks/mark.ts | 줄 묶음 나누기(코드 펜스 추적)·인라인 조각·색 정리 (순수) |
| tests/todo-mark.test.tsx | 순수 함수 + 가짜 호스트 렌더 테스트 |
테스트: `claude plugin test ./todo-mark` (검증만: `claude plugin validate ./todo-mark`)
규칙:
- 표시 문자열 `▶ **할 일:** ` 은 fable(v0.43.0)과의 약속 — 여기서 바꾸지 않는다. 받아들이는 접두(목록 기호)만 명세로 넓힌다(v2.18.0).
- 코드 펜스 안·들여쓴 줄·인용은 칠하지 않는다. 아래 들여쓴 줄이 딸린 목록 할 일 줄도 칠하지 않는다(나누면 중첩이 풀림). 할 일 줄이 없는 블록은 `next(e)` 그대로.
- 할 일 줄이 있는 블록에서는 `next` 를 부르지 않는다. 고친 `text` 로 부른 뒤 실패하면 잘린 응답이 남는다(2026-12-12 실측).
- ANSI 를 쓰지 않는다. `MessageDisplay` 의 색은 재개하면 사라지고, `props.text` 의 제어문자는 호스트가 거부한다(같은 실측).
- 터미널 표면에서만 그린다. 데스크톱·VS Code·모바일은 [모름].
ADR: docs/design/baseline.md · 명세: docs/spec/v2.17.0.md(기본), docs/spec/v2.18.0.md(목록 기호)
