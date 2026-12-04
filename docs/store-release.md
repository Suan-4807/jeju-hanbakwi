# 스토어에 올리기 — 구글 플레이 · 앱 스토어 튜토리얼

> 2026-12-04 기준. 비용 · 규칙은 자주 바뀌므로 **올리기 전에 맨 아래 공식 링크로 다시 확인**하세요. ⏳ 표시는 이 프로젝트에서 아직 안 된 것입니다.

## 한눈에 보기

| | 구글 플레이 (안드로이드) | 앱 스토어 (iOS) |
|---|---|---|
| 개발자 등록 | 구글 계정 + 신원 확인 | Apple ID + 개인(또는 법인) 등록 |
| 비용 | 1회 약 $25 (확인 필요) | 해마다 약 $99 (확인 필요) |
| 필요한 장비 | Windows 로 충분 (이 PC 에서 `.aab` 까지 만들었음) | **Mac + Xcode 필수** (Windows 만으로는 못 올림) |
| 올리는 파일 | `.aab` (앱 번들) | Xcode 로 만든 아카이브(.ipa) |
| 첫 출시 조건 | 2023-11-13 이후 만든 **개인 계정**은 비공개(폐쇄) 테스트 **12명 · 14일 연속** 뒤에야 정식 출시 가능 | TestFlight 로 시험 가능, 심사 후 출시 |
| 개인정보 | 처리방침 **주소(URL)** + 데이터 보안 양식 | 처리방침 URL + 개인정보 "영양 표시" |
| 계정 만들기 있는 앱 | 앱 안에서 계정 삭제 요청 방법 필요 | **앱 안에서** 계정 삭제를 시작할 수 있어야 함 (가이드라인 5.1.1) |

## 0. 올리기 전에 이 프로젝트에서 정할 것

| 할 일 | 상태 |
|---|---|
| **앱 ID** (`applicationId`, 지금 `com.goldmagnet.jeju_hanbakwi`). **스토어에 한 번 올리면 못 바꿉니다.** 바꿀 거면 지금: `app/android/app/build.gradle.kts` 의 `applicationId` · `namespace` | ⏳ 정하기 |
| 앱 이름 | ✅ "제주 한 바퀴" (`AndroidManifest.xml`) |
| 앱 아이콘 (지금은 Flutter 기본 아이콘) — 1024×1024 PNG 를 만들어 `flutter_launcher_icons` 패키지로 적용(새 패키지라 설치 전에 말씀드림) | ⏳ |
| 처리방침 주소 — 웹 `/privacy` 를 **운영 주소**로 (지금은 `my-jeju` 브랜치 배포 주소) | ⏳ |
| 처리방침 7번 연락처 이메일 채우기 (`docs/privacy.md` · `web/src/lib/privacy.ts` · `app/lib/privacy.dart` 세 곳) | ⏳ |
| **계정 삭제**: 구글 로그인으로 계정이 생기므로 앱 안에 "계정 삭제" 기능이 필요(두 스토어 공통 요구). 지금은 없음 | ⏳ 다음 작업 |
| 스크린샷(폰 2~8장), 짧은 설명 80자 · 긴 설명 4000자 | ⏳ |
| 심사용 로그인 계정 (로그인이 필요한 기능이 있으면 심사자에게 알려 줘야 함) | ⏳ |
| 서버: 배포 API 주소로 앱을 만들고, 리뷰를 쓰려면 Supabase 에 `005_reviews.sql` 실행 | ⏳ (사람이 할 일) |

### 데이터 보안(Play) · 개인정보 영양 표시(App Store) 답안

처리방침(`docs/privacy.md`)과 같게 답합니다.

| 데이터 | 수집 | 목적 | 공유 |
|---|---|---|---|
| 이메일 주소 (구글 · 이메일 로그인) | 예 | 앱 기능(로그인) | 처리 위탁: Supabase |
| 닉네임 · 별점 · 리뷰 글 | 예 | 앱 기능(리뷰 표시) | 다른 이용자에게 공개 |
| 사용자 ID · 사용 기록(시각) | 예 | 앱 기능(무료 횟수) | 아니오 |
| 위치 · 연락처 · 사진 · 결제 | 아니오 | — | — |
| 하루에게 보낸 질문 글 | AI 답을 만들 때 Google(Gemini)에 전달, 저장 안 함 | 앱 기능 | 처리 위탁: Google |
| 전송 중 암호화 | 예 (HTTPS) | | |
| 삭제 요청 | 예 (연락처 · 앱 안 삭제 ⏳) | | |

대상 연령: **14세 이상**(처리방침 6번과 같게). 광고: 없음.

## 1. 앱 서명 열쇠 만들기 (한 번만, 안드로이드)

JDK 의 `keytool` 로 업로드 열쇠를 만듭니다. (Android Studio 를 깔았다면 `C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe`)

```powershell
keytool -genkey -v -keystore $env:USERPROFILE\upload-keystore.jks -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

1. 열쇠 파일은 **프로젝트 밖**(위 명령은 내 사용자 폴더)에 둡니다. 비밀번호는 직접 정하고, **채팅 · 문서 · 커밋에 적지 않습니다.** 잃어버리면 앱 업데이트가 어려워지니 백업해 두세요.
2. `app/android/key.properties.example` 을 `app/android/key.properties` 로 복사하고 비밀번호 · `storeFile` 경로를 채웁니다. (`key.properties` 와 `*.jks` 는 `.gitignore` 에 들어 있어 git 에 안 올라갑니다.)
3. 이 파일이 있으면 release 빌드가 내 열쇠로 서명하고, 없으면 debug 열쇠로 서명합니다(스토어에는 못 올림).

## 2. 안드로이드 앱 번들(.aab) 만들기

```powershell
cd app
flutter build appbundle --release --dart-define=API_URL=https://jeju-hanbakwi-api-topaz.vercel.app
```

- 결과: `app/build/app/outputs/bundle/release/app-release.aab` (이 PC 에서 만들어 봄, 약 57MB).
- `Release app bundle failed to strip debug symbols` 라는 안내가 나와도 `.aab` 는 만들어집니다(Windows 에서 흔한 안내, 파일은 조금 커짐).
- **버전 올리기**: 다시 올릴 때마다 `app/pubspec.yaml` 의 `version: 1.0.0+1` 에서 `+` 뒤 숫자(versionCode)를 **반드시 올립니다.** 같은 숫자는 업로드가 거절됩니다.
- 미리 시험: `flutter build apk --release` 로 만든 apk 를 폰에 설치해 봅니다.

## 3. 구글 플레이 올리기

1. **개발자 계정**: <https://play.google.com/console/signup> → 개인 또는 조직 선택, 등록비 결제, 신원 확인(신분증 · 주소, 며칠 걸릴 수 있음).
2. **앱 만들기**: Play Console > 앱 만들기 > 이름 "제주 한 바퀴", 언어, 앱/무료, 선언 체크.
3. **앱 콘텐츠**(왼쪽 메뉴 "대시보드"의 필수 항목)를 모두 채웁니다.
   - 개인정보처리방침 URL (위 0번의 운영 주소)
   - 앱 액세스: 로그인이 필요한 기능이 있으면 심사용 계정 안내
   - 광고: 없음 · 콘텐츠 등급 설문 · 대상 연령 (14세 이상)
   - 데이터 보안: 위 표대로
   - 계정 삭제: 삭제 요청 방법(앱 안 + 웹 주소)
4. **스토어 등록정보**: 이름 · 짧은/긴 설명 · 아이콘 512×512 · 대표 이미지 1024×500 · 폰 스크린샷.
5. **테스트 단계**: 내부 테스트(본인 포함 몇 명, 바로 가능) → 폐쇄 테스트. **개인 계정(2023-11-13 이후 생성)은 폐쇄 테스트에서 12명이 14일 연속 참여해야 "프로덕션 신청"이 열립니다.** 테스터는 Play Console 에서 만든 구글 그룹 · 이메일 목록으로 초대합니다. 조직 계정은 이 조건이 없습니다.
6. **프로덕션** 출시: `.aab` 업로드 → 출시 노트 → 검토 요청. 심사는 보통 며칠. (Play 앱 서명 사용에 동의하면 구글이 최종 서명 열쇠를 보관하고 내 열쇠는 "업로드 열쇠"가 됩니다.)
7. **목표 API 수준(targetSdk)**: 새 앱 · 업데이트는 구글이 정한 최신 기준 이상이어야 합니다. Flutter 가 정해 주는 값(`flutter.targetSdkVersion`)을 쓰므로, Flutter 를 최신으로 올리면 따라갑니다. 업로드할 때 기준에 못 미치면 Console 이 알려 줍니다.

## 4. 앱 스토어(iOS) 올리기

Windows 만으로는 iOS 앱을 만들고 올릴 수 없습니다. **Mac + Xcode** 가 필요하고, 없으면 Mac 대여 · 클라우드 빌드(Codemagic 등, 요금 확인 필요)를 씁니다.

1. **Apple Developer Program** 등록: <https://developer.apple.com/programs/enroll/> — Apple ID(2단계 인증), 개인 또는 법인, 연회비. 승인에 며칠 걸릴 수 있습니다.
2. **이 저장소에는 `app/ios` 폴더가 없습니다.** Mac 에서 한 번 만듭니다.
   ```bash
   cd app
   flutter create --platforms=ios .
   ```
   Xcode 로 `ios/Runner.xcworkspace` 를 열고 Bundle Identifier(안드로이드 ID 와 같게 두는 것이 편함) · Team(내 개발자 계정) · 앱 이름 "제주 한 바퀴" 를 맞춥니다.
3. 구글 로그인 돌아오는 주소(`com.goldmagnet.jejuhanbakwi://login-callback`)를 `ios/Runner/Info.plist` 의 URL Types 에 넣고, Supabase 의 Redirect URLs 와 같은지 확인합니다.
4. **SDK 기준**: 2026-04-28 부터 App Store Connect 에 올리는 iOS 앱은 **iOS 26 SDK(= 그 Xcode) 이상**으로 만들어야 합니다.
5. 빌드 · 올리기: `flutter build ipa --release --dart-define=API_URL=...` → Xcode 의 Organizer 또는 Transporter 로 업로드.
6. **App Store Connect**: 앱 만들기 → 설명 · 스크린샷(아이폰 크기별) · 키워드 · 연령 등급 · **개인정보 처리방침 URL** · **앱 개인정보(영양 표시)**(위 표대로) · 심사용 로그인 계정 → TestFlight 로 시험 → 심사 제출.
7. **계정 삭제**: 가이드라인 5.1.1 에 따라 계정을 만들 수 있는 앱은 **앱 안에서** 삭제를 시작할 수 있어야 합니다. 이 앱은 구글 로그인으로 계정이 생기므로 iOS 심사 전에 꼭 필요합니다(⏳).
8. 외부 결제 · 광고가 없고 로그인은 구글(Supabase)만 쓰므로 "Sign in with Apple" 의무는 해당 여부를 심사 가이드라인(4.8)으로 한 번 더 확인합니다.

## 5. 한 줄 순서 (안드로이드 먼저)

1. 앱 ID 정하기 → 열쇠 만들기 → `key.properties` 채우기
2. 계정 삭제 기능 · 처리방침 운영 주소 · 연락처 · 아이콘 · 스크린샷 준비
3. `flutter build appbundle --release --dart-define=API_URL=...` (버전 올리기)
4. Play Console: 계정 → 앱 → 앱 콘텐츠 → 내부 테스트 → (개인 계정이면) 12명 14일 → 프로덕션
5. iOS 는 Mac 이 준비되면 4번 절차

## 공식 문서

- [Google Play: 새 개인 계정의 테스트 요구사항](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Apple: 업로드 최소 요구사항(SDK)](https://developer.apple.com/support/upcoming-requirements/)
- [Apple: 앱 심사 가이드라인 (5.1.1 계정 삭제 포함)](https://developer.apple.com/app-store/review/guidelines/)
- [Flutter: 안드로이드 앱 출시](https://docs.flutter.dev/deployment/android) · [iOS 앱 출시](https://docs.flutter.dev/deployment/ios)
- 비용(구글 약 $25 1회, Apple 약 $99/년)은 위 사이트의 등록 화면에서 최신 금액을 확인하세요.
