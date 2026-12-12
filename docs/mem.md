# 세션 메모 (갱신 2026-12-12 · v2.17.0 릴리스·설치)

## 끝낸 것
- v2.4.1~v2.16.0 릴리스(git log·CHANGELOG). GitLab 미러 secret `GITLAB_TOKEN` 만료 시 조용히 실패 → 새 토큰 + `gh secret set`.
- v2.17.0 릴리스(8694da9, `docs/spec/v2.17.0.md` F1·F2, todo-mark 0.1.0): `▶ **할 일:** ` 줄 색칠. `ui.render` `AssistantMessage` 로 그림(ANSI 는 재개하면 색이 사라져 버림). tmux 실측: 폭 110·60 배치 호스트와 같음, 재개·포커스 끔 OK. 사용자 설치본 2.17.0, todo-mark enabled 확인.
- 진행 방식 확정(`docs/guides/run-policy.md`): 네 항목 모두 `보고하고 계속`(릴리스 포함).

## 열린 것
- todo-mark 설치본에서 빨간 줄이 보이는지 사용자 확인 대기(`docs/guides/user-commands.md` 3행).
- todo-mark 실측 안 함: 라이트 테마, 데스크톱·VS Code(터미널만 칠함), 다른 OS 의 응답 첫 글자 `●`, 2.1.346 보다 낮은 버전.
- 실측 안 함: agent-flow 작업 중 행의 `HH:MM–`, 리셋 시각 실제 재개 submit, 백업 재개, 주간 소진 때 `seven_day` 값.
- 낮음: qhud 테스트의 `ui.status` 가드 2개·스텁 정리(v2.15.0), 알림 문구(리셋)와 취소 문구(재개) 시각 1분 차이.
- 리뷰 낮음 보류(v2.13.0): `markResume` 예외 시 취소 알림 누락, refresh 경합 시 `↻` 최대 15초 빠짐, 출처 없음 = 사람 취급, `usageReport` keys 길이 무제한.
- qhud 낮음 보류(v2.12.1): 백업 변수 1개, 백업 콜백 autoResume 재확인 없음, 리로드 뒤 mainBusy 오판.
- qhud register.tsx 330/350 — 재개 기능 더 붙으면 분할(baseline 3항 ADR 개정) 검토. agent-flow.test.tsx 474/500.
- 보안 낮음 보류(v2.8.0): `cleanReason` 주석, 비 Cf 필러, arm 분기 `[Compact?]` 잔류. validate 경고 qhud gating hook `.catch` 없음(기존).

## 다음에
- 다음 실제 한도 알림 때 리셋 뒤 재개 제출 관찰. 자동 결정 미확인 1건(`docs/issue/auto-decisions.md`).
