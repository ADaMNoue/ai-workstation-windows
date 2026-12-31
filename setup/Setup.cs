using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: System.Reflection.AssemblyTitle("AI WorkStation Setup")]
[assembly: System.Reflection.AssemblyProduct("AI WorkStation")]
[assembly: System.Reflection.AssemblyDescription("Мастер установки AI WorkStation для Windows")]
[assembly: System.Reflection.AssemblyCompany("Adam Noue")]
[assembly: System.Reflection.AssemblyVersion("0.0.1.0")]
[assembly: System.Reflection.AssemblyFileVersion("0.0.1.0")]
[assembly: System.Reflection.AssemblyInformationalVersion("0.0.1b")]

namespace AIWorkStationSetup
{
    internal sealed class InstallOptions
    {
        public string TargetDir;
        public bool DoWebView2;
        public bool DoWinPkFilter;
        public bool DoVcRedist;
        public bool Shortcuts;
        public bool Launch;
    }

    internal sealed class InstallResult
    {
        public bool Success;
        public bool RebootRecommended;
        public string FatalError = "";
        public List<string> Warnings = new List<string>();
        public List<string> Components = new List<string>();
    }

    internal static class InstallerCore
    {
        public const string ProductVersion = "0.0.1b";

        private static readonly string[] PayloadDirs = { "runtime", "web", "WorkSvpn", "shell", "tools" };
        private static readonly string[] TopFiles =
        {
            "AI Work Station.exe",
            "icon-bold.ico",
            "server.py",
            "README.md",
            "LICENSE",
            ".gitignore",
            "Microsoft.Web.WebView2.Core.dll",
            "Microsoft.Web.WebView2.WinForms.dll",
            "WebView2Loader.dll",
            "AI WorkStation.bat",
            "Остановить AI WorkStation.bat",
            "Создать ярлык на рабочем столе.bat"
        };

        public static string SourceDir
        {
            get { return Path.GetDirectoryName(Application.ExecutablePath); }
        }

        private static string ReadRootValue(RegistryKey root, string subKey, string valueName)
        {
            try
            {
                using (RegistryKey key = root.OpenSubKey(subKey))
                {
                    if (key == null) return null;
                    object value = key.GetValue(valueName);
                    return value == null ? null : value.ToString();
                }
            }
            catch
            {
                return null;
            }
        }

        public static string GetWebView2Version()
        {
            string[] subKeys =
            {
                @"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3014226-FE2A-4295-8BDF-00C3A9A7E4C5}",
                @"SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}",
                @"SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3014226-FE2A-4295-8BDF-00C3A9A7E4C5}",
                @"SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
            };
            RegistryKey[] roots = { Registry.LocalMachine, Registry.CurrentUser };
            foreach (RegistryKey root in roots)
            {
                foreach (string subKey in subKeys)
                {
                    string pv = ReadRootValue(root, subKey, "pv");
                    if (!string.IsNullOrEmpty(pv) && pv != "0.0.0.0") return pv;
                }
            }
            return "";
        }

        public static bool IsWinPkFilterInstalled()
        {
            try
            {
                using (RegistryKey key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services\ndisrd"))
                {
                    if (key != null) return true;
                }
            }
            catch { }
            return false;
        }

        public static string GetVcRedistVersion()
        {
            string[] subKeys =
            {
                @"SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64",
                @"SOFTWARE\WOW6432Node\Microsoft\VisualStudio\14.0\VC\Runtimes\x64"
            };
            foreach (string subKey in subKeys)
            {
                try
                {
                    using (RegistryKey key = Registry.LocalMachine.OpenSubKey(subKey))
                    {
                        if (key == null) continue;
                        object installed = key.GetValue("Installed");
                        bool ok = installed != null && (installed.ToString() == "1");
                        if (!ok) continue;
                        object version = key.GetValue("Version");
                        return version == null ? "установлен" : version.ToString();
                    }
                }
                catch { }
            }
            return "";
        }

        public static int GetDotNetRelease()
        {
            string value = ReadRootValue(Registry.LocalMachine, @"SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full", "Release");
            int release;
            if (int.TryParse(value, out release)) return release;
            return 0;
        }

        private static string FormatExitCode(int code)
        {
            if (code >= 0) return code.ToString();
            return "0x" + unchecked((uint)code).ToString("X8");
        }

        private static string TrimForLog(string text, int max)
        {
            if (string.IsNullOrEmpty(text)) return "";
            string oneLine = text.Replace("\r", " ").Replace("\n", " | ").Trim();
            if (oneLine.Length <= max) return oneLine;
            return oneLine.Substring(0, max) + " …";
        }

        private static int RunProcess(string fileName, string arguments, int timeoutMs, Action<string> log)
        {
            ProcessStartInfo psi = new ProcessStartInfo(fileName, arguments);
            psi.UseShellExecute = false;
            psi.CreateNoWindow = true;
            psi.RedirectStandardOutput = true;
            psi.RedirectStandardError = true;
            using (Process process = new Process())
            {
                process.StartInfo = psi;
                StringBuilder outBuf = new StringBuilder();
                StringBuilder errBuf = new StringBuilder();
                process.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
                {
                    if (e.Data != null) lock (outBuf) { outBuf.AppendLine(e.Data); }
                };
                process.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
                {
                    if (e.Data != null) lock (errBuf) { errBuf.AppendLine(e.Data); }
                };
                process.Start();
                process.BeginOutputReadLine();
                process.BeginErrorReadLine();
                if (!process.WaitForExit(timeoutMs))
                {
                    try { process.Kill(); } catch { }
                    log("  Операция превысила допустимое время и была прервана.");
                    return -9999;
                }
                process.WaitForExit();
                string o;
                string er;
                lock (outBuf) { o = outBuf.ToString().Trim(); }
                lock (errBuf) { er = errBuf.ToString().Trim(); }
                if (o.Length > 0) log("  " + TrimForLog(o, 700));
                if (er.Length > 0) log("  " + TrimForLog(er, 700));
                return process.ExitCode;
            }
        }

        private static void CopyTree(string sourceDir, string targetDir, string targetRoot, Action<string> log)
        {
            Directory.CreateDirectory(targetDir);
            foreach (string file in Directory.GetFiles(sourceDir))
            {
                string dest = Path.Combine(targetDir, Path.GetFileName(file));
                string rel = dest.Substring(targetRoot.Length).TrimStart(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                if ((string.Equals(rel, @"WorkSvpn\config\settings.json", StringComparison.OrdinalIgnoreCase) ||
                     string.Equals(rel, @"WorkSvpn\libs\proxifyre\app-config.json", StringComparison.OrdinalIgnoreCase)) &&
                    File.Exists(dest))
                {
                    log("Сохранены прежние настройки: " + rel);
                    continue;
                }
                File.Copy(file, dest, true);
            }
            foreach (string dir in Directory.GetDirectories(sourceDir))
            {
                string name = Path.GetFileName(dir);
                if (name.Equals("logs", StringComparison.OrdinalIgnoreCase)) continue;
                if (name.Equals("__pycache__", StringComparison.OrdinalIgnoreCase)) continue;
                CopyTree(dir, Path.Combine(targetDir, name), targetRoot, log);
            }
        }

        private static void CopyPayload(string source, string target, Action<string> log)
        {
            string mainExe = Path.Combine(source, "AI Work Station.exe");
            if (!File.Exists(mainExe))
            {
                throw new InvalidOperationException("Не найден файл AI Work Station.exe рядом с установщиком. Полностью распакуйте ZIP-архив в папку и запустите «Установить AI WorkStation.exe» из неё (не запускайте установщик прямо из архива).");
            }
            foreach (string dir in PayloadDirs)
            {
                string from = Path.Combine(source, dir);
                if (Directory.Exists(from)) CopyTree(from, Path.Combine(target, dir), target, log);
            }
            foreach (string file in TopFiles)
            {
                string from = Path.Combine(source, file);
                if (!File.Exists(from)) continue;
                File.Copy(from, Path.Combine(target, file), true);
            }
            log("Файлы программы скопированы в папку установки.");
        }

        private static void CreateShortcuts(string target, Action<string> log)
        {
            // Ярлыки создаются напрямую через WScript.Shell, без запуска PowerShell:
            // так мастер не зависит от кодировки .ps1 и политики выполнения скриптов.
            string exe = Path.Combine(target, "AI Work Station.exe");
            if (!File.Exists(exe)) throw new InvalidOperationException("Не найден AI Work Station.exe в папке установки.");
            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            string programs = Environment.GetFolderPath(Environment.SpecialFolder.Programs);
            if (string.IsNullOrEmpty(desktop)) throw new InvalidOperationException("Не удалось определить путь к рабочему столу пользователя.");
            if (string.IsNullOrEmpty(programs)) throw new InvalidOperationException("Не удалось определить путь к меню «Пуск» пользователя.");
            string startDir = Path.Combine(programs, "AI WorkStation");
            Directory.CreateDirectory(startDir);
            string icon = Path.Combine(target, "icon-bold.ico");
            string[] linkPaths =
            {
                Path.Combine(desktop, "AI WorkStation.lnk"),
                Path.Combine(startDir, "AI WorkStation.lnk")
            };
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            if (shellType == null) throw new InvalidOperationException("В системе не зарегистрирован компонент WScript.Shell.");
            object shell = null;
            try
            {
                shell = Activator.CreateInstance(shellType);
                foreach (string linkPath in linkPaths)
                {
                    object shortcut = null;
                    try
                    {
                        shortcut = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { linkPath });
                        Type shortcutType = shortcut.GetType();
                        shortcutType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { exe });
                        shortcutType.InvokeMember("Arguments", BindingFlags.SetProperty, null, shortcut, new object[] { "" });
                        shortcutType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { target });
                        shortcutType.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { "AI WorkStation" });
                        if (File.Exists(icon))
                        {
                            shortcutType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { icon + ",0" });
                        }
                        shortcutType.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
                        log("Ярлык создан: " + linkPath);
                    }
                    catch (TargetInvocationException tie)
                    {
                        Exception inner = tie.InnerException ?? tie;
                        throw new InvalidOperationException("Не удалось сохранить ярлык «" + linkPath + "»: " + inner.Message, inner);
                    }
                    finally
                    {
                        if (shortcut != null) Marshal.ReleaseComObject(shortcut);
                    }
                }
            }
            finally
            {
                if (shell != null) Marshal.ReleaseComObject(shell);
            }
        }

        public static InstallResult Install(InstallOptions options, Action<string> log, Action<int> progress)
        {
            if (log == null) log = delegate(string s) { };
            if (progress == null) progress = delegate(int p) { };
            InstallResult result = new InstallResult();
            string source = SourceDir;
            try
            {
                if (options == null) throw new InvalidOperationException("Не заданы параметры установки.");
                if (string.IsNullOrWhiteSpace(options.TargetDir)) throw new InvalidOperationException("Не указана папка установки.");
                string target = Path.GetFullPath(options.TargetDir);
                if (target.Length <= 3) throw new InvalidOperationException("Выберите отдельную папку для установки, например %LOCALAPPDATA%\\AI-WorkStation.");
                if (!File.Exists(Path.Combine(source, "AI Work Station.exe")))
                {
                    throw new InvalidOperationException("Не найден файл AI Work Station.exe рядом с установщиком. Полностью распакуйте ZIP-архив в папку и запустите «Установить AI WorkStation.exe» из неё (не запускайте установщик прямо из архива).");
                }
                log("Папка установки: " + target);
                Directory.CreateDirectory(target);
                progress(4);

                if (options.DoWebView2)
                {
                    string installer = Path.Combine(source, "redist", "MicrosoftEdgeWebView2RuntimeInstallerX64.exe");
                    if (!File.Exists(installer))
                    {
                        result.Warnings.Add("Установщик Microsoft Edge WebView2 Runtime не найден в архиве (redist\\MicrosoftEdgeWebView2RuntimeInstallerX64.exe). Установите его вручную с официального сайта Microsoft.");
                        log("WebView2 Runtime: установщик не найден — пропуск.");
                    }
                    else
                    {
                        log("Установка Microsoft Edge WebView2 Runtime (Evergreen Standalone x64). Это может занять несколько минут…");
                        int code = RunProcess(installer, "/silent /install", 1200000, log);
                        if (code == 0 || code == 3010)
                        {
                            result.Components.Add("Microsoft Edge WebView2 Runtime — установлен" + (code == 3010 ? " (нужна перезагрузка)" : ""));
                            if (code == 3010) result.RebootRecommended = true;
                            log("WebView2 Runtime: установка завершена успешно.");
                        }
                        else
                        {
                            string msg = "WebView2 Runtime не установлен (код " + FormatExitCode(code) + "). Установите его вручную с официальной страницы Microsoft.";
                            result.Warnings.Add(msg);
                            log("WebView2 Runtime: " + msg);
                        }
                    }
                }
                else
                {
                    log("WebView2 Runtime: установка не требуется (уже установлен или пропущен пользователем).");
                }
                progress(28);

                if (options.DoWinPkFilter)
                {
                    string msi = Path.Combine(source, "redist", "Windows.Packet.Filter.3.6.1.1.x64.msi");
                    if (!File.Exists(msi))
                    {
                        result.Warnings.Add("Установщик драйвера Windows Packet Filter не найден в архиве (redist\\Windows.Packet.Filter.3.6.1.1.x64.msi).");
                        log("Windows Packet Filter: MSI не найден — пропуск.");
                    }
                    else
                    {
                        log("Установка драйвера Windows Packet Filter 3.6.1.1 x64 (нужен для перенаправления трафика WorkSvpn/ProxiFyre)…");
                        int code = RunProcess("msiexec.exe", "/i \"" + msi + "\" /qn /norestart", 600000, log);
                        if (code == 0 || code == 3010)
                        {
                            result.Components.Add("Windows Packet Filter 3.6.1.1 x64 — установлен" + (code == 3010 ? " (нужна перезагрузка)" : ""));
                            if (code == 3010) result.RebootRecommended = true;
                            log("Windows Packet Filter: установка завершена успешно.");
                        }
                        else if (code == 1638)
                        {
                            result.Components.Add("Windows Packet Filter — уже установлен (другая версия)");
                            log("Windows Packet Filter: уже установлена другая версия — пропуск.");
                        }
                        else
                        {
                            string msg = "Windows Packet Filter не установлен (код " + FormatExitCode(code) + "). Кнопка Vpn запустит ядро ByeDPI, но перенаправление трафика приложений может не работать.";
                            result.Warnings.Add(msg);
                            log("Windows Packet Filter: " + msg);
                        }
                    }
                }
                else
                {
                    log("Windows Packet Filter (драйвер для WorkSvpn): установка не требуется (уже установлен или пропущен пользователем).");
                }
                progress(46);

                if (options.DoVcRedist)
                {
                    string vc = Path.Combine(source, "redist", "VC_redist.x64.exe");
                    if (!File.Exists(vc))
                    {
                        result.Warnings.Add("Установщик Microsoft Visual C++ Redistributable x64 не найден в архиве (redist\\VC_redist.x64.exe).");
                        log("Visual C++ Redistributable: установщик не найден — пропуск.");
                    }
                    else
                    {
                        log("Установка Microsoft Visual C++ 2015–2022 Redistributable (x64)…");
                        int code = RunProcess(vc, "/install /quiet /norestart", 600000, log);
                        if (code == 0 || code == 3010)
                        {
                            result.Components.Add("Microsoft Visual C++ 2015–2022 Redistributable (x64) — установлен" + (code == 3010 ? " (нужна перезагрузка)" : ""));
                            if (code == 3010) result.RebootRecommended = true;
                            log("Visual C++ Redistributable: установка завершена успешно.");
                        }
                        else if (code == 1638)
                        {
                            result.Components.Add("Microsoft Visual C++ Redistributable — уже установлен (другая версия)");
                            log("Visual C++ Redistributable: уже установлена другая версия — пропуск.");
                        }
                        else
                        {
                            string msg = "Visual C++ Redistributable не установлен (код " + FormatExitCode(code) + "). Приложение сможет работать, но компонентам WorkSvpn может не хватить системных библиотек.";
                            result.Warnings.Add(msg);
                            log("Visual C++ Redistributable: " + msg);
                        }
                    }
                }
                else
                {
                    log("Visual C++ Redistributable x64: установка не требуется (уже установлен или пропущен пользователем).");
                }
                progress(58);

                log("Копирование файлов AI WorkStation " + ProductVersion + "…");
                CopyPayload(source, target, log);
                result.Components.Add("Файлы AI WorkStation " + ProductVersion + " — установлены в " + target);
                progress(86);

                if (options.Shortcuts)
                {
                    log("Создание ярлыков «AI WorkStation» на рабочем столе и в меню «Пуск»…");
                    try
                    {
                        CreateShortcuts(target, log);
                        result.Components.Add("Ярлыки: рабочий стол и меню «Пуск»");
                    }
                    catch (Exception ex)
                    {
                        result.Warnings.Add("Не удалось создать ярлыки: " + ex.Message);
                        log("Ярлыки: ошибка — " + ex.Message);
                    }
                }
                else
                {
                    log("Ярлыки: создание пропущено пользователем.");
                }
                progress(100);
                if (result.Warnings.Count > 0) log("Установка завершена с предупреждениями: " + result.Warnings.Count + ".");
                else log("Установка завершена успешно.");
                result.Success = true;
            }
            catch (Exception ex)
            {
                result.Success = false;
                result.FatalError = ex.Message;
                log("КРИТИЧЕСКАЯ ОШИБКА: " + ex.Message);
            }
            return result;
        }
    }

    internal sealed class SetupForm : Form
    {
        private static readonly Color HeaderBack = Color.FromArgb(9, 16, 28);
        private static readonly Color AccentBlue = Color.FromArgb(23, 147, 209);
        private static readonly Color Muted = Color.FromArgb(96, 108, 124);
        private static readonly Color CardBack = Color.FromArgb(245, 248, 252);
        private static readonly Color OkColor = Color.FromArgb(24, 121, 78);
        private static readonly Color WarnColor = Color.FromArgb(176, 98, 0);
        private static readonly Color DangerColor = Color.FromArgb(185, 28, 28);

        private readonly bool webViewInstalled;
        private readonly string webViewVersion;
        private readonly bool driverInstalled;
        private readonly bool vcInstalled;
        private readonly string vcVersion;

        private Panel contentPanel;
        private Panel[] pages;
        private Button backBtn;
        private Button nextBtn;
        private Button cancelBtn;
        private CheckBox webViewCheck;
        private CheckBox driverCheck;
        private CheckBox vcCheck;
        private CheckBox shortcutsCheck;
        private CheckBox launchCheck;
        private Label folderInfoLabel;
        private Label diskLabel;
        private TextBox folderBox;
        private TextBox logBox;
        private ProgressBar progressBar;
        private Label progressStageLabel;
        private RichTextBox summaryBox;
        private Label finishTitleLabel;
        private Label finishIntroLabel;
        private int pageIndex;
        private bool installing;
        private bool launchAfterInstall;
        private string installedTarget;

        public bool LaunchAfterInstall { get { return launchAfterInstall; } }
        public string InstalledTarget { get { return installedTarget; } }

        public SetupForm()
        {
            webViewVersion = InstallerCore.GetWebView2Version();
            webViewInstalled = webViewVersion.Length > 0;
            driverInstalled = InstallerCore.IsWinPkFilterInstalled();
            vcVersion = InstallerCore.GetVcRedistVersion();
            vcInstalled = vcVersion.Length > 0;

            Text = "Установка AI WorkStation " + InstallerCore.ProductVersion;
            ClientSize = new Size(880, 780);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.White;
            Font = new Font("Segoe UI", 9.5F);
            AutoScaleMode = AutoScaleMode.None;
            try
            {
                string iconPath = Path.Combine(InstallerCore.SourceDir, "icon-bold.ico");
                if (File.Exists(iconPath)) Icon = new Icon(iconPath);
            }
            catch { }
            BuildUi();
            ShowPage(0, false);
            FormClosing += OnSetupFormClosing;
        }

        private static Label MakeLabel(string text, int x, int y, int width, int height, Font font, Color color)
        {
            Label label = new Label();
            label.Text = text;
            label.Location = new Point(x, y);
            label.Size = new Size(width, height);
            label.Font = font;
            label.ForeColor = color;
            label.BackColor = Color.Transparent;
            label.TextAlign = ContentAlignment.TopLeft;
            return label;
        }

        private static Button MakeButton(string text, int width)
        {
            Button button = new Button();
            button.Text = text;
            button.Width = width;
            button.Height = 32;
            button.Margin = new Padding(8, 0, 0, 0);
            button.UseVisualStyleBackColor = true;
            return button;
        }

        private Label AddPageHeader(Panel page, string title, string subtitle)
        {
            Label titleLabel = MakeLabel(title, 32, 18, 816, 34, new Font("Segoe UI", 16F, FontStyle.Bold), Color.FromArgb(17, 24, 39));
            Label subLabel = MakeLabel(subtitle, 32, 56, 816, 42, new Font("Segoe UI", 9.5F), Muted);
            page.Controls.Add(titleLabel);
            page.Controls.Add(subLabel);
            return titleLabel;
        }

        private Panel NewPage()
        {
            Panel page = new Panel();
            page.Dock = DockStyle.Fill;
            page.BackColor = Color.White;
            page.AutoScroll = true;
            page.Visible = false;
            return page;
        }

        private Panel BuildHeader()
        {
            Panel header = new Panel();
            header.Dock = DockStyle.Fill;
            header.BackColor = HeaderBack;
            try
            {
                using (Stream resource = typeof(SetupForm).Assembly.GetManifestResourceStream("AIWorkStationSetup.icon.png"))
                {
                    if (resource != null)
                    {
                        using (Image sourceImage = Image.FromStream(resource))
                        {
                            PictureBox picture = new PictureBox();
                            picture.Image = new Bitmap(sourceImage);
                            picture.Location = new Point(28, 17);
                            picture.Size = new Size(58, 58);
                            picture.SizeMode = PictureBoxSizeMode.Zoom;
                            picture.BackColor = HeaderBack;
                            header.Controls.Add(picture);
                        }
                    }
                }
            }
            catch { }
            Label title = new Label();
            title.Text = "Установка AI WorkStation";
            title.ForeColor = Color.White;
            title.BackColor = Color.Transparent;
            title.Font = new Font("Segoe UI", 17F, FontStyle.Bold);
            title.AutoSize = true;
            title.Location = new Point(102, 17);
            header.Controls.Add(title);
            Label sub = new Label();
            sub.Text = "Версия " + InstallerCore.ProductVersion + "  ·  Windows 10/11 x64  ·  мастер установки";
            sub.ForeColor = Color.FromArgb(158, 176, 200);
            sub.BackColor = Color.Transparent;
            sub.Font = new Font("Segoe UI", 9.5F);
            sub.AutoSize = true;
            sub.Location = new Point(104, 52);
            header.Controls.Add(sub);
            Panel accent = new Panel();
            accent.Dock = DockStyle.Bottom;
            accent.Height = 3;
            accent.BackColor = AccentBlue;
            header.Controls.Add(accent);
            return header;
        }

        private Panel BuildFooter()
        {
            Panel footer = new Panel();
            footer.Dock = DockStyle.Fill;
            footer.BackColor = Color.FromArgb(243, 245, 248);
            Panel line = new Panel();
            line.Dock = DockStyle.Top;
            line.Height = 1;
            line.BackColor = Color.FromArgb(214, 220, 228);
            FlowLayoutPanel flow = new FlowLayoutPanel();
            flow.Dock = DockStyle.Fill;
            flow.FlowDirection = FlowDirection.RightToLeft;
            flow.WrapContents = false;
            flow.Padding = new Padding(0, 15, 24, 0);
            flow.BackColor = Color.FromArgb(243, 245, 248);
            cancelBtn = MakeButton("Отмена", 104);
            nextBtn = MakeButton("Далее >", 124);
            backBtn = MakeButton("< Назад", 108);
            cancelBtn.Click += delegate { OnCancelClick(); };
            nextBtn.Click += delegate { OnNextClick(); };
            backBtn.Click += delegate { OnBackClick(); };
            flow.Controls.Add(cancelBtn);
            flow.Controls.Add(nextBtn);
            flow.Controls.Add(backBtn);
            footer.Controls.Add(flow);
            footer.Controls.Add(line);
            return footer;
        }

        private void BuildUi()
        {
            TableLayoutPanel root = new TableLayoutPanel();
            root.Dock = DockStyle.Fill;
            root.ColumnCount = 1;
            root.RowCount = 3;
            root.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, 90F));
            root.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, 64F));
            root.BackColor = Color.White;
            contentPanel = new Panel();
            contentPanel.Dock = DockStyle.Fill;
            contentPanel.BackColor = Color.White;
            pages = new Panel[5];
            pages[0] = BuildWelcomePage();
            pages[1] = BuildComponentsPage();
            pages[2] = BuildFolderPage();
            pages[3] = BuildProgressPage();
            pages[4] = BuildFinishPage();
            for (int i = 0; i < pages.Length; i++)
            {
                contentPanel.Controls.Add(pages[i]);
            }
            root.Controls.Add(BuildHeader(), 0, 0);
            root.Controls.Add(contentPanel, 0, 1);
            root.Controls.Add(BuildFooter(), 0, 2);
            Controls.Add(root);
        }

        private Panel BuildWelcomePage()
        {
            Panel page = NewPage();
            AddPageHeader(page, "Добро пожаловать в AI WorkStation", "Настольный ИИ-чат для Windows: WebView2, встроенный Python, VPN и виджеты.");
            int dotnet = InstallerCore.GetDotNetRelease();
            string dotnetText = dotnet >= 528040 ? "4.8 или новее (Release " + dotnet + ")" : (dotnet > 0 ? "обнаружена устаревшая версия (Release " + dotnet + "), требуется .NET Framework 4.8" : "не обнаружена, требуется .NET Framework 4.8");
            StringBuilder text = new StringBuilder();
            text.AppendLine("AI WorkStation — отдельное приложение Windows для общения с DeepSeek API и OpenAI-совместимыми сервисами. Устанавливать Python, Node.js или OpenCode не нужно: портативный Python 3.12 уже входит в комплект.");
            text.AppendLine();
            text.AppendLine("Что будет сделано:");
            text.AppendLine("  • файлы программы будут скопированы в выбранную папку (по умолчанию %LOCALAPPDATA%\\AI-WorkStation);");
            text.AppendLine("  • созданы ярлыки «AI WorkStation» на рабочем столе и в меню «Пуск»;");
            text.AppendLine("  • при необходимости установлены дополнительные компоненты, которые вы отметите на следующем шаге.");
            text.AppendLine();
            text.AppendLine("Что не входит в установку:");
            text.AppendLine("  • API-ключ DeepSeek — его нужно получить на platform.deepseek.com и вставить в Настройках приложения (пошаговая инструкция — в README.md и на странице релиза);");
            text.AppendLine("  • оплата и тарифы — приложение работает с вашим ключом и вашим балансом DeepSeek.");
            text.AppendLine();
            text.AppendLine("Проверка требований:");
            text.AppendLine("  • Windows: " + Environment.OSVersion.VersionString + " (64-бит);");
            text.AppendLine("  • .NET Framework: " + dotnetText + ";");
            text.AppendLine("  • WebView2 Runtime: " + (webViewInstalled ? "установлен (версия " + webViewVersion + ")" : "не найден — будет предложен к установке") + ";");
            text.AppendLine("  • Windows Packet Filter (драйвер VPN): " + (driverInstalled ? "установлен" : "не найден — нужен только для VPN") + ".");
            text.AppendLine();
            text.AppendLine("Мастер запущен с правами администратора: они нужны для установки драйвера VPN и системных компонентов. Установку можно отменить до начала копирования файлов. Нажмите «Далее >».");
            RichTextBox box = new RichTextBox();
            box.ReadOnly = true;
            box.BorderStyle = BorderStyle.None;
            box.BackColor = Color.White;
            box.Location = new Point(32, 104);
            box.Size = new Size(816, 490);
            box.Font = new Font("Segoe UI", 10.5F);
            box.ForeColor = Color.FromArgb(31, 41, 55);
            box.DetectUrls = true;
            box.TabStop = false;
            box.Text = text.ToString();
            page.Controls.Add(box);
            return page;
        }

        private CheckBox AddComponentCard(Panel page, int y, int height, string title, bool installed, string statusText, string explanation)
        {
            Panel card = new Panel();
            card.Location = new Point(32, y);
            card.Size = new Size(816, height);
            card.BackColor = CardBack;
            CheckBox check = new CheckBox();
            check.Text = title;
            check.Location = new Point(14, 10);
            check.Size = new Size(784, 25);
            check.Font = new Font("Segoe UI", 10F, FontStyle.Bold);
            check.ForeColor = Color.FromArgb(17, 24, 39);
            check.BackColor = CardBack;
            check.Checked = !installed;
            check.Enabled = !installed;
            check.UseVisualStyleBackColor = false;
            Label status = new Label();
            status.Text = statusText;
            status.Location = new Point(14, 39);
            status.Size = new Size(788, 20);
            status.Font = new Font("Segoe UI", 9F, FontStyle.Bold);
            status.ForeColor = installed ? OkColor : WarnColor;
            status.BackColor = CardBack;
            status.TextAlign = ContentAlignment.MiddleLeft;
            Label explain = new Label();
            explain.Text = explanation;
            explain.Location = new Point(14, 63);
            explain.Size = new Size(786, height - 70);
            explain.Font = new Font("Segoe UI", 9F);
            explain.ForeColor = Color.FromArgb(55, 65, 81);
            explain.BackColor = CardBack;
            explain.TextAlign = ContentAlignment.TopLeft;
            card.Controls.Add(check);
            card.Controls.Add(status);
            card.Controls.Add(explain);
            page.Controls.Add(card);
            return check;
        }

        private Panel BuildComponentsPage()
        {
            Panel page = NewPage();
            AddPageHeader(page, "Дополнительные компоненты", "Отметьте, что установить. Уже установленные компоненты показаны серым и не ставятся повторно.");
            int y = 102;
            webViewCheck = AddComponentCard(
                page, y, 148,
                "Microsoft Edge WebView2 Runtime (x64) — движок окна программы",
                webViewInstalled,
                webViewInstalled
                    ? "Статус: уже установлен — версия " + webViewVersion + ". Повторная установка не нужна."
                    : "Статус: не найден — рекомендуется установить: без него окно приложения не откроется.",
                "Встроенный в Windows движок Microsoft Edge, который отрисовывает интерфейс AI WorkStation. Если его нет, приложение не запустится. Установщик уже лежит в архиве: redist\\MicrosoftEdgeWebView2RuntimeInstallerX64.exe. Установка занимает несколько минут.");
            y += 148 + 10;
            driverCheck = AddComponentCard(
                page, y, 164,
                "Windows Packet Filter 3.6.1.1 (x64) — драйвер для встроенного VPN WorkSvpn",
                driverInstalled,
                driverInstalled
                    ? "Статус: уже установлен (служба ndisrd). Повторная установка не нужна."
                    : "Статус: не найден — нужен только для работы VPN; если не пользуетесь VPN, можно снять галочку.",
                "Драйвер перехвата сетевого трафика, через который ProxiFyre направляет трафик выбранных приложений (по умолчанию — приложения из настроек) в локальный SOCKS5-прокси WorkSvpn. Без драйвера кнопка Vpn запустит ядро ByeDPI, но трафик браузера и других программ через VPN не пойдёт. Установщик: redist\\Windows.Packet.Filter.3.6.1.1.x64.msi.");
            y += 164 + 10;
            vcCheck = AddComponentCard(
                page, y, 140,
                "Microsoft Visual C++ 2015–2022 Redistributable (x64) — системные библиотеки C++",
                vcInstalled,
                vcInstalled
                    ? "Статус: уже установлен — версия " + vcVersion + ". Повторная установка не нужна."
                    : "Статус: не найден — рекомендуется установить: библиотеки нужны компонентам WorkSvpn на чистой Windows.",
                "Системные библиотеки времени выполнения для программ, написанных на C++. Оригинальный комплект ByeDPI Manager поставлял их вместе с драйвером; на чистой Windows они могут понадобиться WorkSvpn/ProxiFyre. Если сомневаетесь — оставьте галочку. Установщик: redist\\VC_redist.x64.exe.");
            return page;
        }

        private Panel BuildFolderPage()
        {
            Panel page = NewPage();
            AddPageHeader(page, "Папка установки", "Выберите папку установки. Права администратора нужны только дополнительным компонентам.");
            Label pathLabel = MakeLabel("Папка установки:", 32, 104, 816, 20, new Font("Segoe UI", 9.5F, FontStyle.Bold), Color.FromArgb(31, 41, 55));
            page.Controls.Add(pathLabel);
            string defaultDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AI-WorkStation");
            folderBox = new TextBox();
            folderBox.Location = new Point(32, 128);
            folderBox.Size = new Size(650, 30);
            folderBox.Font = new Font("Segoe UI", 10F);
            folderBox.Text = defaultDir;
            page.Controls.Add(folderBox);
            Button browse = MakeButton("Обзор…", 140);
            browse.Location = new Point(692, 127);
            browse.Click += delegate
            {
                using (FolderBrowserDialog dialog = new FolderBrowserDialog())
                {
                    dialog.Description = "Куда установить AI WorkStation";
                    dialog.ShowNewFolderButton = true;
                    try { if (Directory.Exists(folderBox.Text.Trim())) dialog.SelectedPath = folderBox.Text.Trim(); } catch { }
                    if (dialog.ShowDialog(this) == DialogResult.OK)
                    {
                        folderBox.Text = dialog.SelectedPath;
                        UpdateFolderInfo();
                    }
                }
            };
            page.Controls.Add(browse);
            folderInfoLabel = MakeLabel("", 32, 168, 816, 44, new Font("Segoe UI", 9.5F, FontStyle.Bold), Muted);
            page.Controls.Add(folderInfoLabel);
            diskLabel = MakeLabel("", 32, 214, 816, 22, new Font("Segoe UI", 9F), Muted);
            page.Controls.Add(diskLabel);
            shortcutsCheck = new CheckBox();
            shortcutsCheck.Text = "Создать ярлык «AI WorkStation» на рабочем столе и в меню «Пуск»";
            shortcutsCheck.Location = new Point(32, 252);
            shortcutsCheck.Size = new Size(816, 24);
            shortcutsCheck.Checked = true;
            page.Controls.Add(shortcutsCheck);
            launchCheck = new CheckBox();
            launchCheck.Text = "Запустить AI WorkStation после завершения установки";
            launchCheck.Location = new Point(32, 284);
            launchCheck.Size = new Size(816, 24);
            launchCheck.Checked = true;
            page.Controls.Add(launchCheck);
            string info = "Что произойдёт при установке:\r\n" +
                "  • файлы программы будут скопированы в выбранную папку; существующая папка data (переписка, настройки, API-ключ, история расходов) не перезаписывается и не удаляется;\r\n" +
                "  • при обновлении сохраняются ваши настройки WorkSvpn: WorkSvpn\\config\\settings.json и список приложений VPN (app-config.json);\r\n" +
                "  • если AI WorkStation запущен, мастер предложит закрыть его перед началом установки;\r\n" +
                "  • дополнительные компоненты, выбранные на предыдущем шаге, устанавливаются до копирования файлов программы.\r\n\r\n" +
                "После установки запустите AI WorkStation с ярлыка и укажите API-ключ в Настройках (шестерёнка в правом верхнем углу). Ключ DeepSeek можно получить на https://platform.deepseek.com/api_keys — подробная инструкция находится в файле README.md.";
            Label infoLabel = MakeLabel(info, 32, 326, 816, 256, new Font("Segoe UI", 9F), Color.FromArgb(75, 85, 99));
            page.Controls.Add(infoLabel);
            folderBox.TextChanged += delegate { UpdateFolderInfo(); };
            return page;
        }

        private Panel BuildProgressPage()
        {
            Panel page = NewPage();
            AddPageHeader(page, "Идёт установка", "Не закрывайте окно мастера до завершения установки.");
            progressBar = new ProgressBar();
            progressBar.Location = new Point(32, 106);
            progressBar.Size = new Size(816, 22);
            progressBar.Minimum = 0;
            progressBar.Maximum = 100;
            progressBar.Style = ProgressBarStyle.Continuous;
            page.Controls.Add(progressBar);
            progressStageLabel = MakeLabel("Подготовка…", 32, 136, 816, 22, new Font("Segoe UI", 9.5F, FontStyle.Bold), Muted);
            page.Controls.Add(progressStageLabel);
            logBox = new TextBox();
            logBox.Location = new Point(32, 166);
            logBox.Size = new Size(816, 408);
            logBox.Multiline = true;
            logBox.ReadOnly = true;
            logBox.ScrollBars = ScrollBars.Vertical;
            logBox.BackColor = Color.FromArgb(10, 18, 31);
            logBox.ForeColor = Color.FromArgb(203, 231, 213);
            logBox.Font = new Font("Consolas", 9.2F);
            logBox.BorderStyle = BorderStyle.FixedSingle;
            logBox.TabStop = false;
            page.Controls.Add(logBox);
            return page;
        }

        private Panel BuildFinishPage()
        {
            Panel page = NewPage();
            finishTitleLabel = AddPageHeader(page, "Установка завершена", "Мастер выполнил все выбранные действия.");
            finishIntroLabel = MakeLabel("Спасибо за установку! Ниже — краткий отчёт. Нажмите «Готово», чтобы закрыть мастер.", 32, 96, 816, 24, new Font("Segoe UI", 9.5F), Muted);
            page.Controls.Add(finishIntroLabel);
            summaryBox = new RichTextBox();
            summaryBox.Location = new Point(32, 128);
            summaryBox.Size = new Size(816, 420);
            summaryBox.ReadOnly = true;
            summaryBox.BorderStyle = BorderStyle.FixedSingle;
            summaryBox.BackColor = CardBack;
            summaryBox.Font = new Font("Segoe UI", 10F);
            summaryBox.ForeColor = Color.FromArgb(31, 41, 55);
            summaryBox.DetectUrls = true;
            summaryBox.TabStop = false;
            page.Controls.Add(summaryBox);
            return page;
        }

        private void UpdateFolderInfo()
        {
            if (folderInfoLabel == null || diskLabel == null) return;
            string dir = folderBox.Text.Trim().Trim('"');
            if (dir.Length == 0)
            {
                folderInfoLabel.Text = "Укажите папку установки.";
                folderInfoLabel.ForeColor = DangerColor;
                diskLabel.Text = "";
                return;
            }
            try
            {
                string full = Path.GetFullPath(dir);
                if (File.Exists(Path.Combine(full, "AI Work Station.exe")))
                {
                    folderInfoLabel.Text = "В этой папке уже установлена AI WorkStation. Файлы программы будут обновлены, а папка data (переписка и настройки) сохранится.";
                    folderInfoLabel.ForeColor = WarnColor;
                }
                else
                {
                    folderInfoLabel.Text = "Новая установка: папка будет создана автоматически.";
                    folderInfoLabel.ForeColor = OkColor;
                }
                string root = Path.GetPathRoot(full);
                if (!string.IsNullOrEmpty(root))
                {
                    DriveInfo drive = new DriveInfo(root);
                    long free = drive.AvailableFreeSpace;
                    diskLabel.Text = "Свободно на диске " + root + ": " + (free / (1024.0 * 1024.0 * 1024.0)).ToString("0.0") + " ГБ. Для установки потребуется около 60 МБ (без учёта скачиваемых компонентов).";
                }
            }
            catch
            {
                folderInfoLabel.Text = "Проверьте правильность пути к папке.";
                folderInfoLabel.ForeColor = DangerColor;
                diskLabel.Text = "";
            }
        }

        private void ShowPage(int index, bool updateLayout)
        {
            pageIndex = index;
            for (int i = 0; i < pages.Length; i++)
            {
                pages[i].Visible = (i == index);
            }
            backBtn.Visible = (index == 1 || index == 2);
            nextBtn.Visible = (index != 3 && !installing);
            cancelBtn.Visible = (index != 4);
            if (index == 4) nextBtn.Text = "Готово";
            else if (index == 2) nextBtn.Text = "Установить";
            else nextBtn.Text = "Далее >";
            if (index == 1) nextBtn.Text = "Далее >";
            if (index == 2)
            {
                UpdateFolderInfo();
                try { nextBtn.Focus(); } catch { }
            }
            AcceptButton = (index == 3) ? null : nextBtn;
            if (updateLayout) PerformLayout();
        }

        private void OnBackClick()
        {
            if (installing) return;
            if (pageIndex == 1) ShowPage(0, true);
            else if (pageIndex == 2) ShowPage(1, true);
        }

        private void OnCancelClick()
        {
            if (installing) return;
            Close();
        }

        private void OnNextClick()
        {
            if (installing) return;
            if (pageIndex == 0)
            {
                ShowPage(1, true);
                return;
            }
            if (pageIndex == 1)
            {
                if (!webViewInstalled && !webViewCheck.Checked)
                {
                    DialogResult answer = MessageBox.Show(this,
                        "WebView2 Runtime не установлен и не отмечен к установке. Без него AI WorkStation не сможет открыть окно.\r\n\r\nПродолжить установку без WebView2?",
                        "AI WorkStation", MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2);
                    if (answer != DialogResult.Yes) return;
                }
                ShowPage(2, true);
                return;
            }
            if (pageIndex == 2)
            {
                string dir = folderBox.Text.Trim().Trim('"');
                if (dir.Length == 0)
                {
                    MessageBox.Show(this, "Укажите папку установки.", "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return;
                }
                try { dir = Path.GetFullPath(dir); }
                catch (Exception ex)
                {
                    MessageBox.Show(this, "Некорректный путь к папке установки: " + ex.Message, "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    return;
                }
                folderBox.Text = dir;
                InstallOptions options = new InstallOptions();
                options.TargetDir = dir;
                options.DoWebView2 = webViewCheck.Checked;
                options.DoWinPkFilter = driverCheck.Checked;
                options.DoVcRedist = vcCheck.Checked;
                options.Shortcuts = shortcutsCheck.Checked;
                options.Launch = launchCheck.Checked;
                if (!EnsureAppClosed()) return;
                StartInstall(options);
                return;
            }
            if (pageIndex == 4)
            {
                Close();
            }
        }

        private bool EnsureAppClosed()
        {
            List<Process> found = new List<Process>();
            foreach (string name in new string[] { "AI Work Station", "AI WorkStation" })
            {
                try { found.AddRange(Process.GetProcessesByName(name)); } catch { }
            }
            if (found.Count == 0) return true;
            DialogResult answer = MessageBox.Show(this,
                "AI WorkStation сейчас запущен. Закрыть его, чтобы продолжить установку?\r\n\r\nПереписка и настройки сохранены на диске; текущий потоковый ответ может прерваться.",
                "Установка AI WorkStation", MessageBoxButtons.YesNo, MessageBoxIcon.Question);
            if (answer != DialogResult.Yes) return false;
            foreach (Process p in found) { try { p.CloseMainWindow(); } catch { } }
            foreach (Process p in found)
            {
                try
                {
                    if (!p.WaitForExit(5000)) p.Kill();
                }
                catch { }
                try { p.Dispose(); } catch { }
            }
            return true;
        }

        private void AppendLog(string line)
        {
            if (InvokeRequired)
            {
                try { Invoke(new Action<string>(AppendLog), line); } catch { }
                return;
            }
            if (logBox == null || logBox.IsDisposed) return;
            logBox.AppendText(line + Environment.NewLine);
            logBox.SelectionStart = logBox.TextLength;
            logBox.ScrollToCaret();
        }

        private void SetProgress(int percent)
        {
            if (InvokeRequired)
            {
                try { Invoke(new Action<int>(SetProgress), percent); } catch { }
                return;
            }
            if (progressBar == null || progressBar.IsDisposed) return;
            int value = Math.Max(0, Math.Min(100, percent));
            progressBar.Value = value;
            if (progressStageLabel != null)
            {
                if (value < 28) progressStageLabel.Text = "Дополнительные компоненты: WebView2 Runtime…";
                else if (value < 46) progressStageLabel.Text = "Дополнительные компоненты: драйвер Windows Packet Filter…";
                else if (value < 58) progressStageLabel.Text = "Дополнительные компоненты: Visual C++ Redistributable…";
                else if (value < 86) progressStageLabel.Text = "Копирование файлов программы…";
                else if (value < 100) progressStageLabel.Text = "Создание ярлыков…";
                else progressStageLabel.Text = "Установка завершена.";
            }
        }

        private async void StartInstall(InstallOptions options)
        {
            installing = true;
            logBox.Clear();
            progressBar.Value = 0;
            progressStageLabel.Text = "Подготовка…";
            ShowPage(3, true);
            backBtn.Enabled = false;
            cancelBtn.Enabled = false;
            AppendLog("Начало установки AI WorkStation " + InstallerCore.ProductVersion);
            AppendLog("Папка установки: " + options.TargetDir);
            AppendLog("Дополнительные компоненты: WebView2=" + (options.DoWebView2 ? "да" : "нет") + ", драйвер VPN=" + (options.DoWinPkFilter ? "да" : "нет") + ", Visual C++=" + (options.DoVcRedist ? "да" : "нет"));
            InstallResult result;
            try
            {
                result = await Task.Run(() => InstallerCore.Install(options, AppendLog, SetProgress));
            }
            catch (Exception ex)
            {
                result = new InstallResult();
                result.Success = false;
                result.FatalError = ex.Message;
            }
            installing = false;
            installedTarget = options.TargetDir;
            launchAfterInstall = options.Launch;
            if (result.Success)
            {
                ShowFinish(result, options);
                ShowPage(4, true);
                backBtn.Enabled = true;
                cancelBtn.Enabled = true;
            }
            else
            {
                AppendLog("Установка не завершена: " + result.FatalError);
                ShowPage(3, true);
                backBtn.Visible = false;
                nextBtn.Visible = false;
                cancelBtn.Visible = true;
                cancelBtn.Enabled = true;
                cancelBtn.Text = "Закрыть";
                MessageBox.Show(this, "Установка не завершена.\r\n\r\n" + result.FatalError, "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void ShowFinish(InstallResult result, InstallOptions options)
        {
            bool warning = result.Warnings.Count > 0;
            finishTitleLabel.Text = warning ? "Установка завершена с предупреждениями" : "Установка завершена";
            finishIntroLabel.Text = "AI WorkStation " + InstallerCore.ProductVersion + " установлен. Нажмите «Готово», чтобы закрыть мастер.";
            StringBuilder text = new StringBuilder();
            text.AppendLine("AI WorkStation " + InstallerCore.ProductVersion + " установлен.");
            text.AppendLine("Папка установки: " + options.TargetDir);
            text.AppendLine(options.Shortcuts ? "Ярлыки «AI WorkStation» созданы на рабочем столе и в меню «Пуск»." : "Ярлыки не создавались (галочка была снята).");
            text.AppendLine();
            if (result.Components.Count > 0)
            {
                text.AppendLine("Выполнено:");
                foreach (string item in result.Components) text.AppendLine("  • " + item);
                text.AppendLine();
            }
            if (warning)
            {
                text.AppendLine("Предупреждения:");
                foreach (string item in result.Warnings) text.AppendLine("  • " + item);
                text.AppendLine();
            }
            text.AppendLine("Что сделать дальше:");
            text.AppendLine("  1. Запустите AI WorkStation с ярлыка «AI WorkStation» на рабочем столе или в меню «Пуск».");
            text.AppendLine("  2. Откройте «Настройки» (шестерёнка в правом верхнем углу окна).");
            text.AppendLine("  3. Получите API-ключ DeepSeek на https://platform.deepseek.com/api_keys (регистрация → API keys → Create new API key → скопировать ключ).");
            text.AppendLine("  4. Вставьте ключ в поле «API-ключ», нажмите «Проверить подключение», затем «Сохранить». Модель по умолчанию — deepseek-flash.");
            text.AppendLine("  5. При желании настройте город погоды, тему оформления, размер текста, папку скриншотов и приложения для WorkSvpn в том же окне настроек.");
            text.AppendLine();
            text.AppendLine("Подробная пошаговая инструкция, включая настройку VPN и решение проблем, — в файле README.md рядом с установщиком и в интернете: https://github.com/ADaMNoue/ai-workstation-windows");
            if (result.RebootRecommended) text.AppendLine("\r\nРекомендуется перезагрузить Windows, чтобы завершить установку компонентов.");
            summaryBox.Text = text.ToString();
        }

        private void OnSetupFormClosing(object sender, FormClosingEventArgs e)
        {
            if (installing)
            {
                e.Cancel = true;
                MessageBox.Show(this, "Идёт установка. Дождитесь её завершения, пожалуйста.", "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
        }
    }

    internal static class Program
    {
        [STAThread]
        private static int Main(string[] args)
        {
            bool silent = false;
            foreach (string raw in args)
            {
                string a = raw.Trim().ToLowerInvariant();
                if (a == "/silent" || a == "/s" || a == "-silent" || a == "--silent") { silent = true; break; }
            }
            if (silent) return RunSilent(args);

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            SetupForm form = new SetupForm();
            Application.Run(form);
            if (form.LaunchAfterInstall && !string.IsNullOrEmpty(form.InstalledTarget))
            {
                try
                {
                    string exe = Path.Combine(form.InstalledTarget, "AI Work Station.exe");
                    if (File.Exists(exe))
                    {
                        ProcessStartInfo psi = new ProcessStartInfo("explorer.exe", "\"" + exe + "\"");
                        psi.UseShellExecute = true;
                        Process.Start(psi);
                    }
                }
                catch { }
            }
            return 0;
        }

        private static void SilentLog(string logFile, string message)
        {
            try
            {
                string line = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + message;
                File.AppendAllText(logFile, line + Environment.NewLine, Encoding.UTF8);
            }
            catch { }
        }

        private static int RunSilent(string[] args)
        {
            string logFile = Path.Combine(Path.GetTempPath(), "AIWorkStation-setup.log");
            try { File.WriteAllText(logFile, "", Encoding.UTF8); } catch { }
            Action<string> log = delegate(string message) { SilentLog(logFile, message); };
            string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AI-WorkStation");
            bool shortcuts = true;
            bool launch = false;
            bool skipWebView2 = false;
            bool skipDriver = false;
            bool skipVc = false;
            foreach (string raw in args)
            {
                string a = raw.Trim().Trim('"');
                string lower = a.ToLowerInvariant();
                if (lower.StartsWith("/dir=")) dir = a.Substring(5).Trim('"');
                else if (lower == "/noshortcuts") shortcuts = false;
                else if (lower == "/launch") launch = true;
                else if (lower == "/skip-webview2" || lower == "/nowebview2") skipWebView2 = true;
                else if (lower == "/skip-vpn-driver" || lower == "/novpndriver") skipDriver = true;
                else if (lower == "/skip-vcredist" || lower == "/novcredist") skipVc = true;
            }
            InstallOptions options = new InstallOptions();
            options.TargetDir = dir;
            options.DoWebView2 = !skipWebView2 && string.IsNullOrEmpty(InstallerCore.GetWebView2Version());
            options.DoWinPkFilter = !skipDriver && !InstallerCore.IsWinPkFilterInstalled();
            options.DoVcRedist = !skipVc && string.IsNullOrEmpty(InstallerCore.GetVcRedistVersion());
            options.Shortcuts = shortcuts;
            options.Launch = launch;
            log("Silent install started. Source: " + InstallerCore.SourceDir + " Target: " + options.TargetDir);
            foreach (Process process in Process.GetProcesses())
            {
                try
                {
                    string name = process.ProcessName;
                    if (name == "AI Work Station" || name == "AI WorkStation")
                    {
                        try { process.CloseMainWindow(); if (!process.WaitForExit(4000)) process.Kill(); } catch { }
                    }
                }
                catch { }
            }
            InstallResult result = InstallerCore.Install(options, log, null);
            log(result.Success ? "Silent install finished successfully." : "Silent install failed: " + result.FatalError);
            foreach (string warning in result.Warnings) log("Warning: " + warning);
            if (result.Success && launch)
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo("explorer.exe", "\"" + Path.Combine(options.TargetDir, "AI Work Station.exe") + "\"");
                    psi.UseShellExecute = true;
                    Process.Start(psi);
                }
                catch { }
            }
            return result.Success ? 0 : 1;
        }
    }
}
