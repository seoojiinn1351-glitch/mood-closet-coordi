# 무드 코디 시뮬레이터 (Mood Closet Coordi)

## 서비스 설명

사고 싶은 옷의 사진과 정보를 등록해 무드를 분석하고, 나만의 옷장에서 관리한 뒤 조합을 담아 저장할 수 있는 웹 코디 시뮬레이터입니다.

- **옷 등록 및 관리 (`index.html`, `closet.html`)**: 옷 사진 미리보기와 함께 카테고리(상의/하의/아우터/신발), 옷 이름, 가격, 구매 링크를 등록하고, 내 옷장에서 `전체 / 상의 / 하의 / 아우터 / 신발 / 찜 / 구매` 필터로 분류할 수 있습니다.
- **찜 및 구매 상태 표시 (`closet.html`, `closet.js`)**: 제일 사고 싶은 아이템에 하트(`♥` / `♡`)를 표시하고, 구매 완료 여부를 토글해 쇼핑 현황을 관리할 수 있습니다.
- **코디 조합 및 저장 (`index.html`, `saved-coordi.html`)**: 카테고리별 슬롯으로 코디를 구성해 총 금액과 무드 조화도를 확인하고, 완성된 조합을 저장된 코디 페이지에 담아 다시 볼 수 있습니다.
- **모바일 반응형 뉴트럴 UI (`style.css`)**: 따뜻한 뉴트럴 톤을 바탕으로 모바일 화면의 세로 길이를 줄이고 버튼·필터 줄바꿈을 최적화했습니다.

## AI 활용 내용

- **이미지 기반 무드 판별 (`app.js`)**: `TensorFlow.js`와 `Teachable Machine` 이미지 모델을 활용해 등록한 옷 사진의 무드(스타일)와 예측 비율을 분석하고 태그로 부여합니다.
- **코디 무드 조화도 안내 (`app.js`)**: 코디 보드에 올라간 아이템들의 무드 조합을 바탕으로 스타일 조화 메시지를 보여줍니다.

## 실행 방법

1. 프로젝트 폴더(`index.html`, `closet.html`, `saved-coordi.html`, `style.css`, `app.js`, `closet.js`, `saved-coordi.js`, `README.md`)를 준비합니다.
2. `app.js` 상단의 `MODEL_URL`에 본인의 Teachable Machine 모델 URL(끝에 `/` 포함)을 연결합니다.
3. Visual Studio Code에서 **Go Live** 확장 프로그램으로 `index.html`을 열거나, GitHub 저장소(`mood-closet-coordi`)에 파일을 업로드한 뒤 **Settings → Pages**에서 `main` 브랜치(`/ (root)`)로 배포해 접속합니다.
   - 등록한 옷과 저장된 코디 데이터는 브라우저의 `localStorage`에 저장됩니다.