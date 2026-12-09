# YouTube Auto Scroll

YouTube 채널 페이지의 영상 목록을 끝까지 자동으로 스크롤해 주는 크롬 확장 프로그램입니다. (Manifest V3)

## 기능

- 채널 페이지(`/@handle`, `/channel/…`, `/c/…`, `/user/…`) 우하단에 플로팅 버튼 표시
- 버튼 클릭 시 페이지 맨 아래까지 자동 스크롤, 다시 클릭하면 중지
- 약 5초 동안 페이지 높이가 변하지 않으면 바닥에 도달한 것으로 보고 자동 종료
- 스크롤 중 마우스 휠/터치로 직접 스크롤하면 자동 스크롤 중단
- YouTube의 SPA 내비게이션(`yt-navigate-finish`)을 감지해 페이지 이동 시 버튼 표시/제거 및 상태 초기화

## 설치 방법

1. 이 저장소를 클론하거나 ZIP으로 내려받습니다.
   ```
   git clone https://github.com/mindul/Chrome_Ext_Scroll.git
   ```
2. 크롬에서 `chrome://extensions`를 엽니다.
3. 우측 상단의 **개발자 모드**를 켭니다.
4. **압축해제된 확장 프로그램을 로드합니다**를 클릭하고 이 폴더를 선택합니다.

## 사용 방법

1. YouTube 채널의 영상 탭 등으로 이동합니다.
2. 우하단의 빨간 버튼(▼)을 클릭하면 스크롤이 시작됩니다.
3. 버튼이 회색 정지(■) 아이콘으로 바뀌며, 다시 클릭하면 중지됩니다.

## 파일 구조

| 파일 | 설명 |
|---|---|
| `manifest.json` | 확장 프로그램 설정 (youtube.com에 content script 주입) |
| `content.js` | 버튼 생성, 자동 스크롤, 종료 판정, 내비게이션 처리 |
| `style.css` | 플로팅 버튼 및 툴팁 스타일 |

## 권한

별도의 크롬 API 권한 없이 `*.youtube.com`에서 content script만 실행합니다.
