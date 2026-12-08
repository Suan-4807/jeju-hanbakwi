import 'package:flutter/material.dart';

/// 디자인 토큰(docs/design.md). 이 값 몇 개만 바꾸면 브랜드 색이 통째로 바뀝니다.
class AppColors {
  static const primary = Color(0xFFF26B1D); // 감귤 오렌지: 주요 버튼, 선택된 칩
  static const primaryDark = Color(0xFFD4560F); // 눌림
  static const secondary = Color(0xFF0F766E); // 바다 틸: 태그, 링크
  static const ink = Color(0xFF1F2430); // 본문 글자
  static const muted = Color(0xFF6B7280); // 보조 글자
  static const line = Color(0xFFE7E2DA); // 테두리
  static const sand = Color(0xFFFAF7F2); // 페이지 바탕
  static const surface = Color(0xFFFFFFFF); // 카드 바탕

  // 어두운 화면(여행 준비 탭). 웹 globals.css 의 night 토큰과 같은 값입니다.
  static const night = Color(0xFF111111); // 바탕
  static const nightRaised = Color(0xFF1E1E1E); // 카드·패널
  static const nightLine = Color(0xFF333333); // 테두리
  static const nightMuted = Color(0xFFA3A3A3); // 보조 글자
  static const nightText = Color(0xFFF5F5F5); // 본문 글자

  // 하루(챗봇 캐릭터, 돌하르방). 웹 globals.css 의 stone 토큰과 같은 값.
  static const stone = Color(0xFFC9C9CD); // 얼굴
  static const stoneDark = Color(0xFF8F8F95); // 모자 · 코
  static const film = Color(0xFF8B5CF6); // 촬영지 지도: 영화 깃발 (넷플릭스=primary, 드라마=secondary 와 구분)
  static const disney = Color(0xFF0EA5E9); // 촬영지 지도: 디즈니+ 깃발
}

class AppRadius {
  static const double card = 16;
  static const double pill = 999;
}

/// 여행 준비 탭에만 씌우는 어두운 테마. 영상 서비스처럼 어두운 바탕에 사진이 돋보이게 합니다.
ThemeData buildNightTheme(ThemeData base) {
  final scheme = base.colorScheme.copyWith(
    brightness: Brightness.dark,
    surface: AppColors.nightRaised,
    onSurface: AppColors.nightText,
    outline: AppColors.nightLine,
  );
  return base.copyWith(
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.night,
    textTheme: base.textTheme.apply(bodyColor: AppColors.nightText, displayColor: AppColors.nightText),
    iconTheme: const IconThemeData(color: AppColors.nightText),
    cardTheme: base.cardTheme.copyWith(
      color: AppColors.nightRaised,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: const BorderSide(color: AppColors.nightLine),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(StadiumBorder()),
        side: const WidgetStatePropertyAll(BorderSide(color: AppColors.nightLine)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.nightText),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 16, vertical: 12)),
      ),
    ),
    chipTheme: base.chipTheme.copyWith(
      shape: const StadiumBorder(side: BorderSide(color: AppColors.nightLine)),
      backgroundColor: AppColors.nightRaised,
      labelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: AppColors.nightText),
    ),
    bottomSheetTheme: const BottomSheetThemeData(backgroundColor: AppColors.nightRaised),
    // 언어 · 필터 팝업 메뉴: 바탕이 밝게 남으면 밝은 글자가 안 보이므로 어둡게 맞춥니다
    popupMenuTheme: PopupMenuThemeData(
      color: AppColors.nightRaised,
      surfaceTintColor: Colors.transparent,
      textStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: AppColors.nightText),
    ),
    listTileTheme: const ListTileThemeData(iconColor: AppColors.nightText), // 팝업 메뉴 체크 표시
    dividerColor: AppColors.nightLine,
  );
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.primary,
    brightness: Brightness.light,
  ).copyWith(
    primary: AppColors.primary,
    secondary: AppColors.secondary,
    surface: AppColors.surface,
    onSurface: AppColors.ink,
    outline: AppColors.line,
  );
  const pill = StadiumBorder();
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.sand,
    // 글꼴은 앱에 함께 넣은 Pretendard 를 씁니다. (pubspec.yaml 의 fonts)
    fontFamily: 'Pretendard',
    // textTheme 은 따로 주지 않습니다. (기본 글자색은 위 colorScheme 의 onSurface 에서 옵니다)
    // Typography.xxx 를 넣으면 그 안의 Roboto 글꼴이 fontFamily 를 덮어써 한글 너비가 틀어집니다.
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.sand,
      foregroundColor: AppColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
    ),
    cardTheme: CardThemeData(
      color: AppColors.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: const BorderSide(color: AppColors.line),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.pressed) ? AppColors.primaryDark : AppColors.primary,
        ),
        foregroundColor: const WidgetStatePropertyAll(Colors.white),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        side: const WidgetStatePropertyAll(BorderSide(color: AppColors.line)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.ink),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: const StadiumBorder(side: BorderSide(color: AppColors.line)),
      backgroundColor: AppColors.surface,
      selectedColor: AppColors.primary,
      // 칩 글자 스타일에는 글꼴과 크기를 꼭 함께 적습니다.
      // 색만 적으면 칩이 기본 글꼴로 너비를 재서, 웹 실행에서 한글이 잘려 보입니다.
      labelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: AppColors.ink),
      secondaryLabelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: Colors.white),
      checkmarkColor: Colors.white,
      showCheckmark: false,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: const BorderSide(color: AppColors.primary, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: AppColors.surface,
      indicatorColor: AppColors.primary.withValues(alpha: 0.15),
    ),
  );
}
