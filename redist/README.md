# Дополнительные компоненты (redist)

Эта папка в **релизном архиве** содержит установщики дополнительных компонентов, которые мастер установки предлагает поставить (только если они ещё не установлены в системе). В git-репозиторий сами установщики не входят из-за размера — они есть в ассете релиза `Ai-WorkStation-Windows-v0.0.1b.zip`.

| Файл в архиве | Что это | Официальный источник |
|---|---|---|
| `MicrosoftEdgeWebView2RuntimeInstallerX64.exe` | Microsoft Edge WebView2 Runtime — Evergreen Standalone Installer (x64), ~295 МБ. Движок окна приложения. | https://go.microsoft.com/fwlink/?linkid=2124701 (страница: https://developer.microsoft.com/microsoft-edge/webview2/) |
| `Windows.Packet.Filter.3.6.1.1.x64.msi` | Windows Packet Filter 3.6.1.1 x64 — драйвер перехвата трафика для ProxiFyre/WorkSvpn. | https://github.com/wiresock/ndisapi/releases/tag/v3.6.1 (взят из комплекта ByeDPI Manager `All_in_one_w64\redist`) |
| `VC_redist.x64.exe` | Microsoft Visual C++ 2015–2022 Redistributable (x64) — системные библиотеки C++. | https://learn.microsoft.com/cpp/windows/latest-supported-vc-redist (взят из комплекта ByeDPI Manager `All_in_one_w64\redist`) |

## Контрольные суммы файлов из релиза v0.0.1b

```text
MicrosoftEdgeWebView2RuntimeInstallerX64.exe
SHA-256: 3676000D661EF2532B384D985C4E508862F3F7C0426A9E7C66895C28D9F0C8AC

Windows.Packet.Filter.3.6.1.1.x64.msi
SHA-256: CC41C7C9A7A03BD83CD39E1A1A0E5B9256A11D1A31C21809DCAE8A5DD6658C27

VC_redist.x64.exe
SHA-256: 8F9FB1B3CFE6E5092CF1225ECD6659DAB7CE50B8BF935CB79BFEDE1F3C895240
```

## Как мастер их использует

- **WebView2 Runtime**: запускается с `/silent /install`, если компонент не обнаружен. Если установлен — повторно не ставится.
- **Windows Packet Filter**: `msiexec.exe /i "<путь>\Windows.Packet.Filter.3.6.1.1.x64.msi" /qn /norestart`, если служба `ndisrd` не обнаружена. Нужен только для перенаправления трафика приложений через WorkSvpn.
- **Visual C++ Redistributable**: `VC_redist.x64.exe /install /quiet /norestart`, если компонент не обнаружен в реестре (`HKLM\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64`).

Установщикам нужны права администратора; мастер установки запускается с манифестом `requireAdministrator` (подтверждение UAC). После установки приложения папка `redist` в установочную папку не копируется.
