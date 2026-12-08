Unicode true
Name "GTA: Selpo — Kamen na Obi Edition"
Caption "GTA: Selpo — Запуск игры"
OutFile "/app/applet/desktop-dist/GTA-SELP.exe"
RequestExecutionLevel user
AutoCloseWindow true
ShowInstDetails nevershow
SetCompressor /SOLID zlib

!define APP_VERSION "1.0.0"
!define INSTALL_DIR "$LOCALAPPDATA\GTA-SELP\${APP_VERSION}"

Page instfiles

Section "Launch"
  IfFileExists "${INSTALL_DIR}\GTA-SELP.exe" LaunchGame ExtractGame

ExtractGame:
  SetOutPath "${INSTALL_DIR}"
  File /r "/app/applet/desktop-builder/out/win-unpacked\*.*"

LaunchGame:
  SetOutPath "${INSTALL_DIR}"
  Exec '"${INSTALL_DIR}\GTA-SELP.exe"'
SectionEnd
