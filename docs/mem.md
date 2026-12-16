# 세션 메모 (갱신 2026-12-16 · v2.18.0 릴리스)

## 끝낸 것
- v2.4.1~v2.17.0 릴리스(git log·CHANGELOG). GitLab 미러 secret `GITLAB_TOKEN` 만료 시 조용히 실패 → 새 토큰 + `gh secret set`.
- v2.17.0: todo-mark 0.1.0(`▶ **할 일:** ` 줄 색칠, `ui.render` `AssistantMessage`).
- v2.18.0(bbb9db2, `docs/spec/v2.18.0.md` F1·F2, todo-mark 0.2.0): 맨 앞 목록 기호(`-`·`*`·`+`·`1.`·`1)`) + 공백 한 칸 뒤 할 일 줄도 칠함, 아래 들여쓴 줄이 딸리면 안 칠함. 원인은 다른 세션 모델이 fable 규칙(줄 맨 앞)을 어기고 목록 안에 씀. release·미러 성공.
- 실측(screen 로그, Claude Code 2.1.348): `- ▶`·`* ▶`·`2. ▶` 줄 256색 211, 인라인 코드 153, 뒤 `3.` 번호 유지, 딸린 줄 있는 항목 안 칠함. 호스트는 `*` 목록 이웃 줄을 `-` 로 그리는데 칠한 줄은 `*` 그대로(명세 가정으로 받아들임).
- 진행 방식(`docs/guides/run-policy.md`): 네 항목 `보고하고 계속`.

## 열린 것
- 이 머신에 tmux 없음 → screen 로 대체(크기 맞추기 어려워 배치 비교는 못 함). 묶음 사이 빈 줄 배치는 사용자 화면에서 확인 필요.
- todo-mark 실측 안 함: 데스크톱·VS Code, 다른 OS 의 `●`, 2.1.346 보다 낮은 버전.
- 실측 안 함: agent-flow 작업 중 행 `HH:MM–`, 리셋 시각 실제 재개 submit, 백업 재개, 주간 소진 `seven_day`.
- 보류 낮음: qhud 테스트 가드·스텁(v2.15.0), 알림/취소 문구 1분 차, v2.13.0·v2.12.1·v2.8.0 리뷰 낮음 항목들, validate 경고 qhud `.catch` 없음.
- qhud register.tsx 330/350 — 재개 기능 더 붙으면 분할 검토. agent-flow.test.tsx 474/500.

## 다음에
- 사용자 설치본 0.2.0 갱신 뒤 실제 응답에서 목록 할 일 줄 색 확인. 자동 결정 미확인 1건(`docs/issue/auto-decisions.md`).
