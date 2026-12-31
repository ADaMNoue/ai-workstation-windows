using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("AI WorkStation")]
[assembly: System.Reflection.AssemblyProduct("AI WorkStation")]
[assembly: System.Reflection.AssemblyDescription("AI WorkStation — настольный ИИ-помощник для Windows")]
[assembly: System.Reflection.AssemblyCompany("Adam Noue")]
[assembly: System.Reflection.AssemblyVersion("0.0.1.0")]
[assembly: System.Reflection.AssemblyFileVersion("0.0.1.0")]
[assembly: System.Reflection.AssemblyInformationalVersion("0.0.1b")]

namespace AIWorkStationNative
{
    internal static class Program
    {
        [STAThread]
        private static void Main()
        {
            bool createdNew;
            using (Mutex mutex = new Mutex(true, "Local\\AIWorkStationNativeSingleInstance", out createdNew))
            {
                if (!createdNew)
                {
                    MessageBox.Show("AI WorkStation уже запущен.", "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return;
                }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new MainForm());
            }
        }
    }

    public sealed class MainForm : Form
    {
        private static readonly Color BgColor = Color.FromArgb(8, 13, 20);
        private static readonly Color TextColor = Color.FromArgb(184, 197, 216);
        private static readonly object LogLock = new object();

        private readonly string appDir;
        private Label loadingLabel;
        private WebView2 webView;
        private Process serverProcess;
        private string baseUrl;
        private bool startedByUs;
        private bool shuttingDown;
        private bool initialLoadFinished;
        private bool captureInProgress;
        private bool lastMaximized;

        private static void NativeLog(string message)
        {
            try
            {
                string dataDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "data");
                Directory.CreateDirectory(dataDir);
                lock (LogLock)
                {
                    File.AppendAllText(
                        Path.Combine(dataDir, "native.log"),
                        DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + " " + message + "\r\n",
                        Encoding.UTF8);
                }
            }
            catch { }
        }

        public MainForm()
        {
            appDir = Path.GetDirectoryName(Application.ExecutablePath);
            Text = "AI WorkStation";
            Rectangle workArea = Screen.PrimaryScreen.WorkingArea;
            int windowWidth = Math.Min(1600, Math.Max(1024, workArea.Width - 80));
            int windowHeight = Math.Min(1000, Math.Max(680, workArea.Height - 80));
            Width = windowWidth;
            Height = windowHeight;
            MinimumSize = new Size(1024, 680);
            StartPosition = FormStartPosition.CenterScreen;
            Rectangle savedBounds;
            bool savedMaximized;
            if (TryLoadWindowState(out savedBounds, out savedMaximized))
            {
                StartPosition = FormStartPosition.Manual;
                Bounds = savedBounds;
                if (savedMaximized) WindowState = FormWindowState.Maximized;
                lastMaximized = savedMaximized;
            }
            Resize += delegate
            {
                if (WindowState == FormWindowState.Maximized) lastMaximized = true;
                else if (WindowState == FormWindowState.Normal) lastMaximized = false;
            };
            BackColor = BgColor;
            ForeColor = TextColor;
            Font = new Font("Segoe UI", 10F);
            AutoScaleMode = AutoScaleMode.None;
            DoubleBuffered = true;
            try
            {
                string iconPath = Path.Combine(appDir, "icon-bold.ico");
                if (File.Exists(iconPath)) Icon = new Icon(iconPath);
            }
            catch { /* иконка не обязательна */ }

            loadingLabel = new Label();
            loadingLabel.Dock = DockStyle.Fill;
            loadingLabel.TextAlign = ContentAlignment.MiddleCenter;
            loadingLabel.Text = "Запуск AI WorkStation…";
            loadingLabel.Font = new Font("Segoe UI", 16F, FontStyle.Regular);
            loadingLabel.ForeColor = TextColor;
            loadingLabel.BackColor = BgColor;
            Controls.Add(loadingLabel);

            Shown += OnShown;
            FormClosing += OnFormClosing;
        }

        private string WindowStatePath
        {
            get { return Path.Combine(appDir, "data", "window-state.txt"); }
        }

        private bool TryLoadWindowState(out Rectangle bounds, out bool maximized)
        {
            bounds = Rectangle.Empty;
            maximized = false;
            try
            {
                string path = WindowStatePath;
                if (!File.Exists(path)) return false;
                int x = 0, y = 0, width = 0, height = 0;
                bool haveX = false, haveY = false, haveWidth = false, haveHeight = false, haveMaximized = false;
                foreach (string rawLine in File.ReadAllLines(path, Encoding.UTF8))
                {
                    string line = rawLine.Trim();
                    int eq = line.IndexOf('=');
                    if (eq <= 0) continue;
                    string key = line.Substring(0, eq).Trim();
                    string value = line.Substring(eq + 1).Trim();
                    int number;
                    if (key == "x" && int.TryParse(value, out number)) { x = number; haveX = true; }
                    else if (key == "y" && int.TryParse(value, out number)) { y = number; haveY = true; }
                    else if (key == "width" && int.TryParse(value, out number)) { width = number; haveWidth = true; }
                    else if (key == "height" && int.TryParse(value, out number)) { height = number; haveHeight = true; }
                    else if (key == "maximized") { maximized = value == "1" || value.Equals("true", StringComparison.OrdinalIgnoreCase); haveMaximized = true; }
                }
                if (!(haveX && haveY && haveWidth && haveHeight && haveMaximized)) return false;
                if (width < MinimumSize.Width || height < MinimumSize.Height) return false;
                Rectangle candidate = new Rectangle(x, y, width, height);
                bool visible = false;
                foreach (Screen screen in Screen.AllScreens)
                {
                    Rectangle intersection = Rectangle.Intersect(screen.WorkingArea, candidate);
                    if (intersection.Width >= 120 && intersection.Height >= 80)
                    {
                        visible = true;
                        break;
                    }
                }
                if (!visible) return false;
                bounds = candidate;
                return true;
            }
            catch (Exception ex)
            {
                NativeLog("Window state load failed: " + ex.Message);
                return false;
            }
        }

        private void SaveWindowState()
        {
            try
            {
                Rectangle bounds;
                bool maximized;
                if (WindowState == FormWindowState.Maximized)
                {
                    bounds = RestoreBounds;
                    maximized = true;
                }
                else if (WindowState == FormWindowState.Minimized)
                {
                    bounds = RestoreBounds;
                    maximized = lastMaximized;
                }
                else
                {
                    bounds = Bounds;
                    maximized = false;
                }
                if (bounds.Width <= 0 || bounds.Height <= 0) return;
                string directory = Path.Combine(appDir, "data");
                Directory.CreateDirectory(directory);
                StringBuilder text = new StringBuilder();
                text.AppendLine("x=" + bounds.X);
                text.AppendLine("y=" + bounds.Y);
                text.AppendLine("width=" + bounds.Width);
                text.AppendLine("height=" + bounds.Height);
                text.AppendLine("maximized=" + (maximized ? "1" : "0"));
                File.WriteAllText(WindowStatePath, text.ToString(), new UTF8Encoding(false));
            }
            catch (Exception ex)
            {
                NativeLog("Window state save failed: " + ex.Message);
            }
        }

        private static string HttpGetText(string url, int timeoutMs)
        {
            try
            {
                HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
                request.Proxy = null;
                request.Timeout = timeoutMs;
                request.ReadWriteTimeout = timeoutMs;
                request.KeepAlive = false;
                using (HttpWebResponse response = (HttpWebResponse)request.GetResponse())
                using (Stream stream = response.GetResponseStream())
                using (StreamReader reader = new StreamReader(stream, Encoding.UTF8))
                {
                    return reader.ReadToEnd();
                }
            }
            catch
            {
                return null;
            }
        }

        private static void PostQuiet(string url, int timeoutMs)
        {
            try
            {
                HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
                request.Method = "POST";
                request.ContentType = "application/json";
                request.Proxy = null;
                request.Timeout = timeoutMs;
                request.ReadWriteTimeout = timeoutMs;
                request.KeepAlive = false;
                byte[] data = Encoding.UTF8.GetBytes("{}");
                request.ContentLength = data.Length;
                using (Stream stream = request.GetRequestStream())
                {
                    stream.Write(data, 0, data.Length);
                }
                using (HttpWebResponse response = (HttpWebResponse)request.GetResponse())
                {
                    // Ответ не нужен: главное, что сервер получил команду остановки.
                }
            }
            catch { }
        }

        private static string FindExistingBaseUrl()
        {
            for (int port = 8741; port <= 8760; port++)
            {
                if (!IsPortOpen(port, 80)) continue;
                string body = HttpGetText("http://127.0.0.1:" + port.ToString() + "/api/health", 350);
                if (!string.IsNullOrEmpty(body) &&
                    body.IndexOf("ai-workstation-windows", StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    return "http://127.0.0.1:" + port.ToString() + "/";
                }
            }
            return null;
        }

        private static bool IsPortOpen(int port, int timeoutMs)
        {
            TcpClient client = null;
            try
            {
                client = new TcpClient();
                IAsyncResult result = client.BeginConnect(IPAddress.Loopback, port, null, null);
                if (!result.AsyncWaitHandle.WaitOne(timeoutMs)) return false;
                client.EndConnect(result);
                return true;
            }
            catch
            {
                return false;
            }
            finally
            {
                if (client != null)
                {
                    try { client.Close(); } catch { }
                }
            }
        }

        private static int FindFreePort()
        {
            for (int port = 8741; port <= 8760; port++)
            {
                TcpListener listener = null;
                try
                {
                    listener = new TcpListener(IPAddress.Loopback, port);
                    listener.Start();
                    listener.Stop();
                    return port;
                }
                catch
                {
                    if (listener != null)
                    {
                        try { listener.Stop(); } catch { }
                    }
                }
            }
            return -1;
        }

        private void StartServerIfNeeded()
        {
            NativeLog("StartServerIfNeeded: appDir=" + appDir);
            baseUrl = FindExistingBaseUrl();
            if (baseUrl != null)
            {
                NativeLog("Using existing server at " + baseUrl);
                startedByUs = false;
                return;
            }

            string pythonw = Path.Combine(appDir, "runtime\\python\\pythonw.exe");
            string server = Path.Combine(appDir, "server.py");
            if (!File.Exists(pythonw))
            {
                throw new Exception("Не найден встроенный Python: " + pythonw);
            }
            if (!File.Exists(server))
            {
                throw new Exception("Не найден файл сервера: " + server);
            }

            int port = FindFreePort();
            if (port < 0)
            {
                throw new Exception("Не удалось найти свободный порт в диапазоне 8741–8760.");
            }

            ProcessStartInfo info = new ProcessStartInfo();
            info.FileName = pythonw;
            info.Arguments = "\"" + server + "\" --no-browser";
            info.WorkingDirectory = appDir;
            info.UseShellExecute = false;
            info.CreateNoWindow = true;
            info.WindowStyle = ProcessWindowStyle.Hidden;
            info.EnvironmentVariables["AIW_PORT"] = port.ToString();
            info.EnvironmentVariables["PYTHONIOENCODING"] = "utf-8";

            serverProcess = Process.Start(info);
            if (serverProcess == null)
            {
                throw new Exception("Не удалось запустить локальный сервер.");
            }
            NativeLog("Started server process pid=" + serverProcess.Id + " on " + baseUrl);
            startedByUs = true;
            baseUrl = "http://127.0.0.1:" + port.ToString() + "/";
        }

        private bool WaitForServer()
        {
            NativeLog("Waiting for server " + baseUrl);
            Stopwatch watch = Stopwatch.StartNew();
            while (watch.ElapsedMilliseconds < 20000)
            {
                if (startedByUs && serverProcess != null && serverProcess.HasExited)
                {
                    NativeLog("Server process exited early, code=" + serverProcess.ExitCode);
                    return false;
                }
                string body = HttpGetText(baseUrl + "api/health", 600);
                if (!string.IsNullOrEmpty(body) &&
                    body.IndexOf("ai-workstation-windows", StringComparison.OrdinalIgnoreCase) >= 0)
                {
                    NativeLog("Server is ready after " + watch.ElapsedMilliseconds + " ms");
                    return true;
                }
                Thread.Sleep(200);
            }
            NativeLog("Server wait timed out");
            return false;
        }

        private static string ReadLogTail(string path, int maxChars)
        {
            try
            {
                if (!File.Exists(path)) return "";
                string text = File.ReadAllText(path, Encoding.UTF8);
                if (text.Length <= maxChars) return text;
                return text.Substring(text.Length - maxChars);
            }
            catch
            {
                return "";
            }
        }

        private async void OnShown(object sender, EventArgs e)
        {
            NativeLog("OnShown begin");
            try
            {
                StartServerIfNeeded();
                if (!WaitForServer())
                {
                    throw new Exception("Локальный сервер не ответил за 20 секунд.");
                }
                await InitializeWebViewAsync();
                NativeLog("InitializeWebViewAsync completed");
            }
            catch (Exception ex)
            {
                NativeLog("STARTUP ERROR: " + ex.ToString());
                ShowStartupError(ex);
            }
        }

        private void ShowStartupError(Exception ex)
        {
            string logPath = Path.Combine(appDir, "data", "server.log");
            string tail = ReadLogTail(logPath, 1400);
            string message = "Не удалось запустить AI WorkStation.\n\n" + ex.Message;
            message += "\n\nЖурнал: " + logPath;
            if (!string.IsNullOrEmpty(tail))
            {
                message += "\n\nПоследние строки журнала:\n" + tail;
            }
            MessageBox.Show(this, message, "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }

        private async System.Threading.Tasks.Task InitializeWebViewAsync()
        {
            NativeLog("InitializeWebViewAsync begin");
            string userDataDir = Path.Combine(appDir, "data", "WebView2");
            Directory.CreateDirectory(userDataDir);
            NativeLog("WebView2 user data dir=" + userDataDir);

            CoreWebView2Environment environment = await CoreWebView2Environment.CreateAsync(null, userDataDir);
            NativeLog("WebView2 environment created");

            webView = new WebView2();
            webView.Dock = DockStyle.Fill;
            webView.DefaultBackgroundColor = BgColor;
            Controls.Add(webView);
            webView.BringToFront();
            loadingLabel.Visible = false;

            await webView.EnsureCoreWebView2Async(environment);
            NativeLog("CoreWebView2 initialized");

            CoreWebView2 core = webView.CoreWebView2;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = true;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = true;

            core.NavigationStarting += OnNavigationStarting;
            core.NavigationCompleted += OnNavigationCompleted;
            core.NewWindowRequested += OnNewWindowRequested;
            core.WebMessageReceived += OnWebMessageReceived;

            core.Navigate(baseUrl);
            NativeLog("Navigate called: " + baseUrl);
        }

        private static void OpenExternal(string url)
        {
            try
            {
                Uri uri;
                if (!Uri.TryCreate(url, UriKind.Absolute, out uri)) return;
                if (uri.Scheme != "http" && uri.Scheme != "https" && uri.Scheme != "mailto") return;
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch { }
        }

        private void OnNavigationStarting(object sender, CoreWebView2NavigationStartingEventArgs e)
        {
            string uri = e.Uri;
            if (string.IsNullOrEmpty(uri)) return;
            if (uri.StartsWith("http://127.0.0.1:", StringComparison.OrdinalIgnoreCase) ||
                uri.StartsWith("http://localhost:", StringComparison.OrdinalIgnoreCase) ||
                uri.StartsWith("about:", StringComparison.OrdinalIgnoreCase) ||
                uri.StartsWith("data:", StringComparison.OrdinalIgnoreCase) ||
                uri.StartsWith("blob:", StringComparison.OrdinalIgnoreCase))
            {
                return;
            }
            e.Cancel = true;
            OpenExternal(uri);
        }

        private void OnNewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            e.Handled = true;
            OpenExternal(e.Uri);
        }

        private async void OnNavigationCompleted(object sender, CoreWebView2NavigationCompletedEventArgs e)
        {
            try
            {
                await System.Threading.Tasks.Task.Delay(700);
                string json = await webView.CoreWebView2.ExecuteScriptAsync(
                    "JSON.stringify({iw:window.innerWidth,ih:window.innerHeight,dpr:window.devicePixelRatio,ow:window.outerWidth,oh:window.outerHeight})");
                NativeLog("Page viewport: " + json + " | Form client=" + ClientSize.Width + "x" + ClientSize.Height +
                    " webView=" + webView.ClientSize.Width + "x" + webView.ClientSize.Height +
                    " workArea=" + Screen.FromControl(this).WorkingArea.Width + "x" + Screen.FromControl(this).WorkingArea.Height);
            }
            catch (Exception ex)
            {
                NativeLog("Viewport log error: " + ex.Message);
            }
            if (initialLoadFinished) return;
            initialLoadFinished = true;
            if (!e.IsSuccess && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
            {
                MessageBox.Show(this,
                    "Не удалось загрузить интерфейс приложения (" + e.WebErrorStatus + ").\nПопробуйте перезапустить AI WorkStation.",
                    "AI WorkStation", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void SendClientMessage(string message)
        {
            try
            {
                if (webView != null && webView.CoreWebView2 != null)
                {
                    webView.CoreWebView2.PostWebMessageAsString(message);
                }
            }
            catch (Exception ex)
            {
                NativeLog("PostWebMessageAsString failed: " + ex.Message);
            }
        }

        private async void OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            string message;
            try
            {
                message = e.TryGetWebMessageAsString();
            }
            catch
            {
                return;
            }
            if (string.IsNullOrEmpty(message)) return;
            if (message == "aiw-pick-folder")
            {
                PickShotFolder();
                return;
            }
            if (message == "aiw-pick-widget-folder")
            {
                PickWidgetFolder();
                return;
            }
            if (message == "aiw-pick-file")
            {
                PickWidgetFile();
                return;
            }
            if (!message.StartsWith("aiw-chat-shot|", StringComparison.Ordinal)) return;
            string[] parts = message.Split('|');
            if (parts.Length != 7 && parts.Length != 8)
            {
                SendClientMessage("aiw-chat-shot:error|Некорректный запрос скриншота");
                return;
            }
            double[] values = new double[6];
            for (int i = 0; i < 6; i++)
            {
                if (!double.TryParse(parts[i + 1], NumberStyles.Float, CultureInfo.InvariantCulture, out values[i]) ||
                    double.IsNaN(values[i]) || double.IsInfinity(values[i]))
                {
                    SendClientMessage("aiw-chat-shot:error|Некорректная область чата");
                    return;
                }
            }
            string preferredSaveDir = parts.Length == 8 ? parts[7].Trim() : "";
            if (captureInProgress)
            {
                SendClientMessage("aiw-chat-shot:error|Скриншот уже делается");
                return;
            }
            captureInProgress = true;
            try
            {
                await CaptureChatShotAsync(values[0], values[1], values[2], values[3], values[4], values[5], preferredSaveDir);
            }
            catch (Exception ex)
            {
                NativeLog("Chat screenshot failed: " + ex.ToString());
                SendClientMessage("aiw-chat-shot:error|Не удалось сделать скриншот");
            }
            finally
            {
                captureInProgress = false;
            }
        }

        private void PickShotFolder()
        {
            try
            {
                using (FolderBrowserDialog dialog = new FolderBrowserDialog())
                {
                    dialog.Description = "Выберите папку для сохранения скриншотов чата";
                    dialog.ShowNewFolderButton = true;
                    string folder = GetDefaultSaveFolder();
                    if (!string.IsNullOrEmpty(folder)) dialog.SelectedPath = folder;
                    if (dialog.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dialog.SelectedPath))
                    {
                        SendClientMessage("aiw-pick-folder:ok|" + dialog.SelectedPath);
                    }
                    else
                    {
                        SendClientMessage("aiw-pick-folder:cancel");
                    }
                }
            }
            catch (Exception ex)
            {
                NativeLog("Folder picker failed: " + ex.ToString());
                SendClientMessage("aiw-pick-folder:error|Не удалось открыть выбор папки");
            }
        }

        private void PickWidgetFolder()
        {
            try
            {
                using (FolderBrowserDialog dialog = new FolderBrowserDialog())
                {
                    dialog.Description = "Выберите папку для виджета";
                    dialog.ShowNewFolderButton = true;
                    if (dialog.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dialog.SelectedPath))
                    {
                        SendClientMessage("aiw-pick-folder:ok|" + dialog.SelectedPath);
                    }
                    else
                    {
                        SendClientMessage("aiw-pick-folder:cancel");
                    }
                }
            }
            catch (Exception ex)
            {
                NativeLog("Widget folder picker failed: " + ex.ToString());
                SendClientMessage("aiw-pick-folder:error|Не удалось открыть выбор папки");
            }
        }

        private void PickWidgetFile()
        {
            try
            {
                using (OpenFileDialog dialog = new OpenFileDialog())
                {
                    dialog.Title = "Выберите программу, файл или ярлык";
                    dialog.Filter = "Программы и ярлыки (*.exe;*.lnk;*.bat;*.cmd;*.url)|*.exe;*.lnk;*.bat;*.cmd;*.url|Все файлы (*.*)|*.*";
                    dialog.FilterIndex = 1;
                    dialog.CheckFileExists = true;
                    dialog.Multiselect = false;
                    if (dialog.ShowDialog(this) == DialogResult.OK && !string.IsNullOrEmpty(dialog.FileName))
                    {
                        SendClientMessage("aiw-pick-file:ok|" + dialog.FileName);
                    }
                    else
                    {
                        SendClientMessage("aiw-pick-file:cancel");
                    }
                }
            }
            catch (Exception ex)
            {
                NativeLog("Widget file picker failed: " + ex.ToString());
                SendClientMessage("aiw-pick-file:error|Не удалось открыть выбор файла");
            }
        }

        private static string GetDefaultSaveFolder()
        {
            try
            {
                string pictures = Environment.GetFolderPath(Environment.SpecialFolder.MyPictures);
                if (!string.IsNullOrEmpty(pictures) && Directory.Exists(pictures)) return pictures;
                string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                if (!string.IsNullOrEmpty(desktop) && Directory.Exists(desktop)) return desktop;
            }
            catch { }
            return null;
        }

        private static Bitmap CropChatArea(Image source, double x, double y, double width, double height, double viewportWidth, double viewportHeight)
        {
            if (source == null || width <= 0 || height <= 0 || viewportWidth <= 0 || viewportHeight <= 0) return null;
            Bitmap bitmap = source as Bitmap;
            if (bitmap == null) return null;
            double scaleX = source.Width / viewportWidth;
            double scaleY = source.Height / viewportHeight;
            int left = (int)Math.Floor(x * scaleX);
            int top = (int)Math.Floor(y * scaleY);
            int right = (int)Math.Ceiling((x + width) * scaleX);
            int bottom = (int)Math.Ceiling((y + height) * scaleY);
            left = Math.Max(0, Math.Min(source.Width - 1, left));
            top = Math.Max(0, Math.Min(source.Height - 1, top));
            right = Math.Max(left + 1, Math.Min(source.Width, right));
            bottom = Math.Max(top + 1, Math.Min(source.Height, bottom));
            int cropWidth = right - left;
            int cropHeight = bottom - top;
            if (cropWidth <= 0 || cropHeight <= 0) return null;
            NativeLog("Chat screenshot crop: source=" + source.Width + "x" + source.Height +
                " viewport=" + viewportWidth.ToString(CultureInfo.InvariantCulture) + "x" + viewportHeight.ToString(CultureInfo.InvariantCulture) +
                " rect=" + left + "," + top + "," + cropWidth + "x" + cropHeight);
            return bitmap.Clone(new Rectangle(left, top, cropWidth, cropHeight), PixelFormat.Format32bppArgb);
        }

        private async System.Threading.Tasks.Task CaptureChatShotAsync(double x, double y, double width, double height, double viewportWidth, double viewportHeight, string preferredSaveDir)
        {
            if (webView == null || webView.CoreWebView2 == null)
            {
                SendClientMessage("aiw-chat-shot:error|Окно приложения ещё не готово");
                return;
            }
            string tempPath = Path.Combine(Path.GetTempPath(), "aiw-chat-shot-" + Guid.NewGuid().ToString("N") + ".png");
            try
            {
                try
                {
                    using (MemoryStream capture = new MemoryStream())
                    {
                        await webView.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, capture);
                        capture.Position = 0;
                        using (Image source = Image.FromStream(capture))
                        using (Bitmap cropped = CropChatArea(source, x, y, width, height, viewportWidth, viewportHeight))
                        {
                            if (cropped == null)
                            {
                                SendClientMessage("aiw-chat-shot:error|Не удалось определить область чата");
                                return;
                            }
                            cropped.Save(tempPath, ImageFormat.Png);
                        }
                    }
                }
                catch (Exception ex)
                {
                    NativeLog("Chat screenshot capture failed: " + ex.ToString());
                    SendClientMessage("aiw-chat-shot:error|Не удалось сделать скриншот чата");
                    return;
                }

                string savedPath = null;
                using (SaveFileDialog dialog = new SaveFileDialog())
                {
                    dialog.Title = "Сохранить скриншот чата";
                    dialog.Filter = "Изображение PNG (*.png)|*.png";
                    dialog.DefaultExt = "png";
                    dialog.AddExtension = true;
                    dialog.OverwritePrompt = true;
                    dialog.FileName = "AI-WorkStation-chat-" + DateTime.Now.ToString("yyyy-MM-dd_HH-mm-ss") + ".png";
                    string folder = (!string.IsNullOrEmpty(preferredSaveDir) && Directory.Exists(preferredSaveDir))
                        ? preferredSaveDir
                        : GetDefaultSaveFolder();
                    if (!string.IsNullOrEmpty(folder)) dialog.InitialDirectory = folder;
                    if (dialog.ShowDialog(this) == DialogResult.OK) savedPath = dialog.FileName;
                }
                if (string.IsNullOrEmpty(savedPath))
                {
                    NativeLog("Chat screenshot save cancelled");
                    SendClientMessage("aiw-chat-shot:cancel");
                    return;
                }
                try
                {
                    File.Copy(tempPath, savedPath, true);
                }
                catch (Exception ex)
                {
                    NativeLog("Chat screenshot save failed: " + ex.ToString());
                    SendClientMessage("aiw-chat-shot:error|Не удалось сохранить файл: " + ex.Message);
                    return;
                }
                NativeLog("Chat screenshot saved: " + savedPath);
                SendClientMessage("aiw-chat-shot:saved|" + savedPath);
            }
            finally
            {
                try
                {
                    if (File.Exists(tempPath)) File.Delete(tempPath);
                }
                catch { }
            }
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            NativeLog("OnFormClosing");
            if (shuttingDown) return;
            shuttingDown = true;
            SaveWindowState();
            try
            {
                if (!string.IsNullOrEmpty(baseUrl))
                {
                    PostQuiet(baseUrl + "api/shutdown", 800);
                }
            }
            catch { }
            if (startedByUs && serverProcess != null)
            {
                try
                {
                    if (!serverProcess.WaitForExit(1500))
                    {
                        serverProcess.Kill();
                    }
                }
                catch { }
                try { serverProcess.Dispose(); } catch { }
            }
        }
    }
}
