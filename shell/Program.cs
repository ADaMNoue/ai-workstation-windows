using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("AI WorkStation")]
[assembly: System.Reflection.AssemblyProduct("AI WorkStation")]
[assembly: System.Reflection.AssemblyDescription("AI WorkStation — настольный ИИ-помощник для Windows")]
[assembly: System.Reflection.AssemblyCompany("Adam Noue")]
[assembly: System.Reflection.AssemblyVersion("1.0.1.0")]
[assembly: System.Reflection.AssemblyFileVersion("1.0.1.0")]
[assembly: System.Reflection.AssemblyInformationalVersion("1.0.1a")]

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

    internal sealed class RoundedButton : Button
    {
        public int CornerRadius { get; set; }
        public Color BorderColor { get; set; }
        public int BorderThickness { get; set; }
        public bool TextAlignLeft { get; set; }
        public bool DrawBackground { get; set; }

        public RoundedButton()
        {
            CornerRadius = 10;
            BorderColor = Color.Transparent;
            BorderThickness = 0;
            DrawBackground = true;
            SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.ResizeRedraw, true);
        }

        private static GraphicsPath RoundedPath(Rectangle rect, int radius)
        {
            GraphicsPath path = new GraphicsPath();
            int d = Math.Max(1, Math.Min(radius * 2, Math.Min(rect.Width, rect.Height)));
            path.AddArc(rect.X, rect.Y, d, d, 180, 90);
            path.AddArc(rect.Right - d, rect.Y, d, d, 270, 90);
            path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
            path.AddArc(rect.X, rect.Bottom - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            Color parentBack = Parent != null ? Parent.BackColor : Color.FromArgb(10, 16, 28);
            if (parentBack.A == 0) parentBack = Color.FromArgb(10, 16, 28);
            using (SolidBrush parentBrush = new SolidBrush(parentBack)) e.Graphics.FillRectangle(parentBrush, ClientRectangle);
            Rectangle rect = new Rectangle(0, 0, Math.Max(1, Width - 1), Math.Max(1, Height - 1));
            if (!DrawBackground)
            {
                Rectangle plainRect = new Rectangle(Padding.Left + 2, 0, Math.Max(1, Width - Padding.Left - Padding.Right - 4), Height);
                TextFormatFlags plainFlags = TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix | TextFormatFlags.EndEllipsis | (TextAlignLeft ? TextFormatFlags.Left : TextFormatFlags.HorizontalCenter);
                TextRenderer.DrawText(e.Graphics, Text ?? "", Font, plainRect, Enabled ? ForeColor : Color.FromArgb(90, 104, 124), plainFlags);
                return;
            }
            Color fill = BackColor;
            if (!Enabled) fill = Color.FromArgb(16, 25, 40);
            else if (ClientRectangle.Contains(PointToClient(Cursor.Position))) fill = Color.FromArgb(Math.Min(255, BackColor.R + 8), Math.Min(255, BackColor.G + 10), Math.Min(255, BackColor.B + 14));
            using (GraphicsPath path = RoundedPath(rect, CornerRadius))
            using (SolidBrush brush = new SolidBrush(fill))
            {
                e.Graphics.FillPath(brush, path);
                if (BorderThickness > 0 && BorderColor.A > 0)
                {
                    using (Pen pen = new Pen(BorderColor, BorderThickness))
                    {
                        e.Graphics.DrawPath(pen, path);
                    }
                }
            }
            Rectangle textRect = new Rectangle(Padding.Left + 2, 0, Math.Max(1, Width - Padding.Left - Padding.Right - 4), Height);
            TextFormatFlags flags = TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix | TextFormatFlags.EndEllipsis | (TextAlignLeft ? TextFormatFlags.Left : TextFormatFlags.HorizontalCenter);
            TextRenderer.DrawText(e.Graphics, Text ?? "", Font, textRect, Enabled ? ForeColor : Color.FromArgb(90, 104, 124), flags);
        }

        protected override void OnPaintBackground(PaintEventArgs pevent) { }
    }

    internal sealed class RoundedPanel : Panel
    {
        public int CornerRadius { get; set; }
        public Color BorderColor { get; set; }
        public int BorderThickness { get; set; }

        public RoundedPanel()
        {
            CornerRadius = 10;
            BorderColor = Color.Transparent;
            BorderThickness = 0;
            SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.ResizeRedraw, true);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            Color parentBack = Parent != null ? Parent.BackColor : Color.FromArgb(10, 16, 28);
            if (parentBack.A == 0) parentBack = Color.FromArgb(10, 16, 28);
            using (SolidBrush parentBrush = new SolidBrush(parentBack)) e.Graphics.FillRectangle(parentBrush, ClientRectangle);
            Rectangle rect = new Rectangle(0, 0, Math.Max(1, Width - 1), Math.Max(1, Height - 1));
            using (GraphicsPath path = new GraphicsPath())
            {
                int d = Math.Max(1, Math.Min(CornerRadius * 2, Math.Min(rect.Width, rect.Height)));
                path.AddArc(rect.X, rect.Y, d, d, 180, 90);
                path.AddArc(rect.Right - d, rect.Y, d, d, 270, 90);
                path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
                path.AddArc(rect.X, rect.Bottom - d, d, d, 90, 90);
                path.CloseFigure();
                using (SolidBrush brush = new SolidBrush(BackColor)) e.Graphics.FillPath(brush, path);
                if (BorderThickness > 0 && BorderColor.A > 0)
                {
                    using (Pen pen = new Pen(BorderColor, BorderThickness)) e.Graphics.DrawPath(pen, path);
                }
            }
            base.OnPaint(e);
        }

        protected override void OnPaintBackground(PaintEventArgs pevent) { }

        protected override void OnResize(EventArgs eventargs)
        {
            base.OnResize(eventargs);
            UpdateRoundedRegion();
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            UpdateRoundedRegion();
        }

        private void UpdateRoundedRegion()
        {
            if (Width <= 0 || Height <= 0) return;
            try
            {
                Rectangle rect = new Rectangle(0, 0, Width, Height);
                int d = Math.Max(1, Math.Min(CornerRadius * 2, Math.Min(rect.Width, rect.Height)));
                using (GraphicsPath path = new GraphicsPath())
                {
                    path.AddArc(rect.X, rect.Y, d, d, 180, 90);
                    path.AddArc(rect.Right - d, rect.Y, d, d, 270, 90);
                    path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
                    path.AddArc(rect.X, rect.Bottom - d, d, d, 90, 90);
                    path.CloseFigure();
                    Region old = Region;
                    Region = new Region(path);
                    if (old != null) old.Dispose();
                }
            }
            catch { }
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
        private CoreWebView2Environment coreEnvironment;
        private CoreWebView2Environment browserEnvironment;
        private Panel browserPanel;
        private Panel browserHost;
        private WebView2 browserWebView;
        private TextBox browserAddress;
        private Button browserBack;
        private Button browserForward;
        private Button browserReload;
        private Button browserHome;
        private Button browserGo;
        private Button browserClose;
        private Button browserMinimize;
        private bool browserMinimized;
        private bool browserNoticeHiddenByMinimize;
        private Label browserLoadingLabel;
        private System.Windows.Forms.Timer browserAnimTimer;
        private ToolTip browserToolTip;
        private DateTime browserAnimStart;
        private int browserAnimFrom;
        private int browserAnimDurationMs;
        private float browserScale = 1f;
        private bool browserOpen;
        private bool browserReady;
        private bool browserInitializing;
        private string browserProxyUrl = "";
        private string browserNoticeActionKind = "";
        private TableLayoutPanel browserRoot;
        private Panel browserNotice;
        private Label browserNoticeLabel;
        private Button browserNoticeAction;
        private Button browserNoticeDismiss;
        private int browserProbeGeneration;
        private int browserPendingNavGeneration = -1;
        private readonly List<BrowserTabInfo> browserTabs = new List<BrowserTabInfo>();
        private int browserActiveTab = -1;
        private BrowserTabStrip browserTabsBar;
        private Button browserNewTabButton;
        private Button browserPinTabButton;
        private Button browserExtensionsButton;
        private Button browserInstalledExtensionsButton;
        private string currentLanguage = "ru";
        private string currentTheme = "dark";
        private string currentAccent = "blue";
        private TableLayoutPanel browserToolbarPanel;
        private TableLayoutPanel browserTabStripPanel;
        private RoundedPanel browserAddressWrap;
        private RoundedPanel browserExtensionsPanel;
        private FlowLayoutPanel extensionsItemsPanel;
        private Label extensionsPanelHint;
        private System.Windows.Forms.Timer extensionsAnimTimer;
        private DateTime extensionsAnimStart;
        private int extensionsAnimFrom;
        private int extensionsAnimTo;
        private bool extensionsPanelOpen;

        private sealed class BrowserTabInfo
        {
            public string Url = "";
            public string Title = "Новая вкладка";
            public bool Pinned = false;
            public bool CustomTitle = false;
            public WebView2 View = null;
        }

        private sealed class BrowserTabStrip : Control
        {
            private readonly MainForm owner;
            private readonly List<TabHit> hits = new List<TabHit>();
            private Rectangle plusRect = Rectangle.Empty;
            private int hoverTab = -1;
            private string hoverPart = "";
            private Font titleFont;
            private Font titleBoldFont;
            private readonly Font iconFont;
            private readonly Font closeFont;
            private readonly Font plusFont;

            private sealed class TabHit
            {
                public int Index;
                public Rectangle TabRect;
                public Rectangle TitleRect;
                public Rectangle PinRect;
                public Rectangle RenameRect;
                public Rectangle CloseRect;
            }

            public BrowserTabStrip(MainForm ownerForm)
            {
                owner = ownerForm;
                SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.ResizeRedraw, true);
                BackColor = owner.BrowserBarColor;
                titleFont = owner.BrowserUiFont(9F, FontStyle.Regular);
                titleBoldFont = owner.BrowserUiFont(9F, FontStyle.Bold);
                iconFont = new Font("Segoe UI Symbol", 8.5F * owner.browserScale, FontStyle.Regular);
                closeFont = new Font("Segoe UI Symbol", 8.5F * owner.browserScale, FontStyle.Regular);
                plusFont = new Font("Segoe UI Symbol", 11F * owner.browserScale, FontStyle.Bold);
                Margin = new Padding(0);
                Dock = DockStyle.Fill;
            }

            public void ApplyTheme()
            {
                Font oldRegular = titleFont;
                Font oldBold = titleBoldFont;
                titleFont = owner.BrowserUiFont(9F, FontStyle.Regular);
                titleBoldFont = owner.BrowserUiFont(9F, FontStyle.Bold);
                try { if (oldRegular != null) oldRegular.Dispose(); } catch { }
                try { if (oldBold != null) oldBold.Dispose(); } catch { }
                BackColor = owner.BrowserBarColor;
                Invalidate();
            }

            private static GraphicsPath RoundPath(Rectangle rect, int radius)
            {
                GraphicsPath path = new GraphicsPath();
                int d = Math.Max(1, Math.Min(radius * 2, Math.Min(rect.Width, rect.Height)));
                path.AddArc(rect.X, rect.Y, d, d, 180, 90);
                path.AddArc(rect.Right - d, rect.Y, d, d, 270, 90);
                path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
                path.AddArc(rect.X, rect.Bottom - d, d, d, 90, 90);
                path.CloseFigure();
                return path;
            }

            private void FillRound(Graphics g, Rectangle rect, int radius, Color fill, Color border)
            {
                using (GraphicsPath path = RoundPath(rect, radius))
                using (SolidBrush brush = new SolidBrush(fill))
                {
                    g.FillPath(brush, path);
                    if (border.A > 0)
                    {
                        using (Pen pen = new Pen(border, owner.BrowserLineWidth)) g.DrawPath(pen, path);
                    }
                }
            }

            protected override void OnPaint(PaintEventArgs e)
            {
                Graphics g = e.Graphics;
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.Clear(BackColor);
                hits.Clear();
                plusRect = Rectangle.Empty;
                int tabHeight = Math.Min(Math.Max(1, Height - owner.BrowserPx(2F)), owner.BrowserPx(30F));
                int top = (Height - tabHeight) / 2;
                int x = owner.BrowserPx(2F);
                int rightLimit = Width - owner.BrowserPx(2F);
                for (int i = 0; i < owner.browserTabs.Count; i++)
                {
                    BrowserTabInfo tab = owner.browserTabs[i];
                    bool active = i == owner.browserActiveTab;
                    int tabWidth = Math.Min(owner.BrowserPx(tab.Pinned ? 252F : 208F), Math.Max(owner.BrowserPx(120F), rightLimit - x));
                    Rectangle tabRect = new Rectangle(x, top, tabWidth, tabHeight);
                    Color chipBack = active ? owner.BrowserActiveTabColor : owner.BrowserTabColor;
                    Color chipBorder = active ? owner.BrowserAccentColor : owner.BrowserTabBorder;
                    FillRound(g, tabRect, owner.BrowserPx(owner.BrowserTabCornerRadius), chipBack, chipBorder);

                    int iconWidth = owner.BrowserPx(24F);
                    int right = tabRect.Right - owner.BrowserPx(4F);
                    Rectangle closeRect = new Rectangle(right - iconWidth, top, iconWidth, tabHeight);
                    right = closeRect.Left;
                    Rectangle renameRect = Rectangle.Empty;
                    if (tab.Pinned)
                    {
                        renameRect = new Rectangle(right - iconWidth, top, iconWidth, tabHeight);
                        right = renameRect.Left;
                    }
                    Rectangle pinRect = new Rectangle(right - iconWidth, top, iconWidth, tabHeight);
                    right = pinRect.Left;
                    Rectangle titleRect = new Rectangle(tabRect.Left + owner.BrowserPx(10F), top, Math.Max(1, right - tabRect.Left - owner.BrowserPx(12F)), tabHeight);
                    if (hoverTab == i && hoverPart == "title")
                    {
                        FillRound(g, titleRect, owner.BrowserPx(Math.Min(owner.BrowserControlCornerRadius, 10F)), owner.BrowserHoverOverlay, Color.Transparent);
                    }
                    string title = string.IsNullOrEmpty(tab.Title) ? tab.Url : tab.Title;
                    TextRenderer.DrawText(g, title, active ? titleBoldFont : titleFont, titleRect, active ? owner.BrowserActiveTabText : owner.BrowserTextColor, TextFormatFlags.Left | TextFormatFlags.VerticalCenter | TextFormatFlags.EndEllipsis | TextFormatFlags.NoPrefix);

                    Color pinColor = tab.Pinned ? Color.FromArgb(255, 199, 92) : (hoverTab == i && hoverPart == "pin" ? owner.BrowserActiveTabText : owner.BrowserMutedColor);
                    TextRenderer.DrawText(g, tab.Pinned ? "★" : "📌", iconFont, pinRect, pinColor, TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix);
                    if (tab.Pinned)
                    {
                        Color renameColor = hoverTab == i && hoverPart == "rename" ? owner.BrowserActiveTabText : owner.BrowserMutedColor;
                        TextRenderer.DrawText(g, "✎", iconFont, renameRect, renameColor, TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix);
                    }
                    Color closeColor = hoverTab == i && hoverPart == "close" ? owner.BrowserActiveTabText : owner.BrowserMutedColor;
                    TextRenderer.DrawText(g, "✕", closeFont, closeRect, closeColor, TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix);

                    hits.Add(new TabHit { Index = i, TabRect = tabRect, TitleRect = titleRect, PinRect = pinRect, RenameRect = renameRect, CloseRect = closeRect });
                    x = tabRect.Right + owner.BrowserPx(5F);
                    if (active)
                    {
                        int plusSize = owner.BrowserPx(30F);
                        plusRect = new Rectangle(x, top, plusSize, tabHeight);
                        Color plusBack = hoverPart == "plus" ? owner.BrowserAccentPlusHover : owner.BrowserControlColor;
                        FillRound(g, plusRect, owner.BrowserPx(owner.BrowserControlCornerRadius), plusBack, owner.BrowserControlBorder);
                        TextRenderer.DrawText(g, "＋", plusFont, plusRect, owner.BrowserTextColor, TextFormatFlags.HorizontalCenter | TextFormatFlags.VerticalCenter | TextFormatFlags.NoPrefix);
                        x = plusRect.Right + owner.BrowserPx(5F);
                    }
                    if (x >= rightLimit) break;
                }
            }

            private string HitPart(Point p, out int tabIndex)
            {
                tabIndex = -1;
                if (!plusRect.IsEmpty && plusRect.Contains(p)) return "plus";
                foreach (TabHit hit in hits)
                {
                    if (hit.CloseRect.Contains(p)) { tabIndex = hit.Index; return "close"; }
                    if (!hit.RenameRect.IsEmpty && hit.RenameRect.Contains(p)) { tabIndex = hit.Index; return "rename"; }
                    if (hit.PinRect.Contains(p)) { tabIndex = hit.Index; return "pin"; }
                    if (hit.TabRect.Contains(p)) { tabIndex = hit.Index; return "title"; }
                }
                return "";
            }

            protected override void OnMouseMove(MouseEventArgs e)
            {
                int tabIndex;
                string part = HitPart(e.Location, out tabIndex);
                if (tabIndex != hoverTab || part != hoverPart)
                {
                    hoverTab = tabIndex;
                    hoverPart = part;
                    Cursor = part.Length > 0 ? Cursors.Hand : Cursors.Default;
                    Invalidate();
                }
                base.OnMouseMove(e);
            }

            protected override void OnMouseLeave(EventArgs e)
            {
                if (hoverTab != -1 || hoverPart.Length > 0)
                {
                    hoverTab = -1;
                    hoverPart = "";
                    Cursor = Cursors.Default;
                    Invalidate();
                }
                base.OnMouseLeave(e);
            }

            protected override void OnMouseDown(MouseEventArgs e)
            {
                if (e.Button == MouseButtons.Left)
                {
                    int tabIndex;
                    string part = HitPart(e.Location, out tabIndex);
                    if (part == "plus") { owner.OpenNewBrowserTabAsync(null); return; }
                    if (part == "close") { owner.CloseBrowserTab(tabIndex); return; }
                    if (part == "rename") { owner.RenameBrowserTab(tabIndex); return; }
                    if (part == "pin") { owner.TogglePinBrowserTab(tabIndex); return; }
                    if (part == "title") { owner.ActivateBrowserTab(tabIndex); return; }
                }
                base.OnMouseDown(e);
            }

            protected override void OnMouseDoubleClick(MouseEventArgs e)
            {
                if (e.Button == MouseButtons.Left)
                {
                    int tabIndex;
                    string part = HitPart(e.Location, out tabIndex);
                    if (part == "title") { owner.RenameBrowserTab(tabIndex); return; }
                }
                base.OnMouseDoubleClick(e);
            }
        }

        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            ApplySystemTitleBarTheme();
        }

        private void OnSystemPreferenceChanged(object sender, UserPreferenceChangedEventArgs e)
        {
            try
            {
                if (!IsHandleCreated || IsDisposed) return;
                if (e.Category == UserPreferenceCategory.General || e.Category == UserPreferenceCategory.Color || e.Category == UserPreferenceCategory.VisualStyle)
                {
                    BeginInvoke(new Action(ApplySystemTitleBarTheme));
                }
            }
            catch { }
        }

        private void ApplySystemTitleBarTheme()
        {
            try
            {
                if (!IsHandleCreated) return;
                bool dark = false;
                using (RegistryKey key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"))
                {
                    if (key != null)
                    {
                        object value = key.GetValue("AppsUseLightTheme");
                        if (value != null)
                        {
                            try { dark = Convert.ToInt32(value) == 0; } catch { }
                        }
                    }
                }
                int useDark = dark ? 1 : 0;
                int result = DwmSetWindowAttribute(Handle, 20, ref useDark, sizeof(int));
                if (result != 0) DwmSetWindowAttribute(Handle, 19, ref useDark, sizeof(int));
                int corner = 2; // DWMWCP_ROUND — системные скруглённые углы Windows 11
                DwmSetWindowAttribute(Handle, 33, ref corner, sizeof(int));
            }
            catch { }
        }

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
            string version = FileVersionInfo.GetVersionInfo(Application.ExecutablePath).ProductVersion;
            if (string.IsNullOrEmpty(version)) version = "1.0.1a";
            Text = "AI WorkStation Ver. " + version;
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
                if (browserPanel != null && browserOpen && (browserAnimTimer == null || !browserAnimTimer.Enabled))
                {
                    PositionBrowserPanel(BrowserOpenTop());
                }
            };
            BackColor = BgColor;
            ForeColor = TextColor;
            try { SystemEvents.UserPreferenceChanged += OnSystemPreferenceChanged; } catch { }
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

        private static string HttpPostJson(string url, string json, int timeoutMs)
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
                byte[] data = Encoding.UTF8.GetBytes(string.IsNullOrEmpty(json) ? "{}" : json);
                request.ContentLength = data.Length;
                using (Stream stream = request.GetRequestStream())
                {
                    stream.Write(data, 0, data.Length);
                }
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

        private static bool JsonFlag(string json, string key)
        {
            if (string.IsNullOrEmpty(json)) return false;
            Match match = Regex.Match(json, "\"" + Regex.Escape(key) + "\"\\s*:\\s*(true|false)");
            return match.Success && match.Groups[1].Value == "true";
        }

        private static int JsonNumber(string json, string key)
        {
            if (string.IsNullOrEmpty(json)) return 0;
            Match match = Regex.Match(json, "\"" + Regex.Escape(key) + "\"\\s*:\\s*(-?\\d+)");
            int value;
            return match.Success && int.TryParse(match.Groups[1].Value, NumberStyles.Integer, CultureInfo.InvariantCulture, out value) ? value : 0;
        }

        private static string JsonText(string json, string key)
        {
            if (string.IsNullOrEmpty(json)) return "";
            Match match = Regex.Match(json, "\"" + Regex.Escape(key) + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"");
            return match.Success ? match.Groups[1].Value : "";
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
                await SyncStoredBrowserExtensionsAsync();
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

            coreEnvironment = await CoreWebView2Environment.CreateAsync(null, userDataDir);
            NativeLog("WebView2 environment created");

            webView = new WebView2();
            webView.Dock = DockStyle.Fill;
            webView.DefaultBackgroundColor = BgColor;
            Controls.Add(webView);
            webView.BringToFront();
            loadingLabel.Visible = false;

            await webView.EnsureCoreWebView2Async(coreEnvironment);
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
            if (message.StartsWith("aiw-accent:", StringComparison.Ordinal))
            {
                string accent = message.Substring("aiw-accent:".Length).Trim().ToLowerInvariant();
                if (accent == "black" || accent == "blue" || accent == "sky" || accent == "teal" || accent == "green" || accent == "amber" || accent == "orange" || accent == "red" || accent == "pink" || accent == "violet"
                    || accent == "ru" || accent == "jp" || accent == "cn" || accent == "in" || accent == "eg" || accent == "gr" || accent == "it" || accent == "fr" || accent == "br" || accent == "mx"
                    || accent == "g1" || accent == "g2" || accent == "g3" || accent == "g4" || accent == "g5" || accent == "g6" || accent == "g7" || accent == "g8" || accent == "g9" || accent == "g10")
                {
                    currentAccent = accent;
                    ApplyNativeBrowserTheme();
                    NativeLog("Application accent set: " + accent);
                }
                return;
            }
            if (message.StartsWith("aiw-theme:", StringComparison.Ordinal))
            {
                string theme = message.Substring("aiw-theme:".Length).Trim().ToLowerInvariant();
                if (theme == "dark" || theme == "light")
                {
                    currentTheme = theme;
                    ApplyNativeBrowserTheme();
                    NativeLog("Application theme set: " + theme);
                }
                return;
            }
            if (message.StartsWith("aiw-language:", StringComparison.Ordinal))
            {
                string code = message.Substring("aiw-language:".Length).Trim().ToLowerInvariant();
                if (code == "ru" || code == "en" || code == "de" || code == "fr" || code == "zh" || code == "ja")
                {
                    currentLanguage = code;
                    ApplyNativeBrowserLanguage();
                    try
                    {
                        if (browserOpen && browserReady && browserWebView != null && browserWebView.CoreWebView2 != null)
                        {
                            BrowserTabInfo tab = ActiveBrowserTab;
                            if (tab != null && IsBrowserLocalUrl(tab.Url))
                            {
                                tab.Url = BrowserHomeUrl;
                                tab.Title = NativeT("Браузер", "Browser", "Browser", "Navigateur", "浏览器", "ブラウザ");
                                RenderBrowserTabs();
                                if (browserWebView != null && browserWebView.CoreWebView2 != null) browserWebView.CoreWebView2.Navigate(tab.Url);
                            }
                        }
                    }
                    catch { }
                    NativeLog("Application language set: " + code);
                }
                return;
            }
            if (message == "aiw-browser-toggle")
            {
                ToggleBrowser();
                return;
            }
            if (message == "aiw-browser-state")
            {
                SendClientMessage(browserOpen ? "aiw-browser:open" : "aiw-browser:close");
                return;
            }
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

        /* ------------------------- Встроенный браузер ------------------------- */

        private bool BrowserLightTheme { get { return currentTheme == "light"; } }
        private static Color ColorFromHex(string hex, Color fallback)
        {
            try
            {
                string value = (hex ?? "").Trim().TrimStart('#');
                if (value.Length != 6) return fallback;
                return Color.FromArgb(255, Convert.ToInt32(value.Substring(0, 2), 16), Convert.ToInt32(value.Substring(2, 2), 16), Convert.ToInt32(value.Substring(4, 2), 16));
            }
            catch { return fallback; }
        }

        private static Color HslToColor(double hue, double sat, double light)
        {
            double h = ((hue % 360) + 360) % 360;
            double s = Math.Max(0, Math.Min(100, sat)) / 100.0;
            double l = Math.Max(0, Math.Min(100, light)) / 100.0;
            double c = (1.0 - Math.Abs(2.0 * l - 1.0)) * s;
            double x = c * (1.0 - Math.Abs((h / 60.0) % 2.0 - 1.0));
            double m = l - c / 2.0;
            double r, g, b;
            if (h < 60) { r = c; g = x; b = 0; }
            else if (h < 120) { r = x; g = c; b = 0; }
            else if (h < 180) { r = 0; g = c; b = x; }
            else if (h < 240) { r = 0; g = x; b = c; }
            else if (h < 300) { r = x; g = 0; b = c; }
            else { r = c; g = 0; b = x; }
            return Color.FromArgb(255,
                Math.Max(0, Math.Min(255, (int)Math.Round((r + m) * 255.0))),
                Math.Max(0, Math.Min(255, (int)Math.Round((g + m) * 255.0))),
                Math.Max(0, Math.Min(255, (int)Math.Round((b + m) * 255.0))));
        }

        private void GetThemeSpec(out double hue, out double sat)
        {
            switch (currentAccent)
            {
                case "black": hue = 220; sat = 0; break;
                case "sky": hue = 199; sat = 52; break;
                case "teal": hue = 173; sat = 46; break;
                case "green": hue = 142; sat = 50; break;
                case "amber": hue = 38; sat = 58; break;
                case "orange": hue = 24; sat = 60; break;
                case "red": hue = 0; sat = 58; break;
                case "pink": hue = 330; sat = 50; break;
                case "violet": hue = 255; sat = 50; break;
                case "ru": hue = 352; sat = 48; break;
                case "jp": hue = 228; sat = 38; break;
                case "cn": hue = 4; sat = 55; break;
                case "in": hue = 178; sat = 44; break;
                case "eg": hue = 205; sat = 46; break;
                case "gr": hue = 209; sat = 55; break;
                case "it": hue = 20; sat = 46; break;
                case "fr": hue = 226; sat = 36; break;
                case "br": hue = 148; sat = 52; break;
                case "mx": hue = 285; sat = 42; break;
                case "g1": hue = 210; sat = 35; break;
                case "g2": hue = 290; sat = 40; break;
                case "g3": hue = 12; sat = 42; break;
                case "g4": hue = 80; sat = 55; break;
                case "g5": hue = 320; sat = 40; break;
                case "g6": hue = 205; sat = 16; break;
                case "g7": hue = 355; sat = 45; break;
                case "g8": hue = 225; sat = 55; break;
                case "g9": hue = 140; sat = 18; break;
                case "g10": hue = 25; sat = 55; break;
                default: hue = 216; sat = 52; break;
            }
        }

        private Color ThemeDarkColor(int level, double saturationFactor)
        {
            double hue, sat;
            GetThemeSpec(out hue, out sat);
            double[] levels = currentAccent == "black"
                ? new double[] { 0.8, 1.8, 3.6, 5.6, 9.0 }
                : new double[] { 2.8, 4.6, 8.0, 11.2, 16.0 };
            int index = Math.Max(0, Math.Min(levels.Length - 1, level));
            return HslToColor(hue, sat * saturationFactor, levels[index]);
        }

        private Color ThemeLightColor(double saturationFactor, double light)
        {
            double hue, sat;
            GetThemeSpec(out hue, out sat);
            return HslToColor(hue, sat * saturationFactor, light);
        }

        private Color ThemeTextColor(bool muted)
        {
            double hue, sat;
            GetThemeSpec(out hue, out sat);
            if (BrowserLightTheme)
            {
                return muted
                    ? HslToColor(hue, Math.Min(28, sat * 0.42), 41)
                    : HslToColor(hue, Math.Min(36, sat * 0.5), 12);
            }
            return muted
                ? HslToColor(hue, Math.Min(20, sat * 0.3), 66)
                : HslToColor(hue, Math.Min(24, sat * 0.38), 94);
        }

        private Color ThemeBorderColor(Color background, bool strong, bool forTab)
        {
            double hue, sat;
            GetThemeSpec(out hue, out sat);
            if (BrowserLightTheme)
            {
                Color baseBorder = HslToColor(hue, Math.Min(55, sat * 0.6), 32);
                return BlendColor(baseBorder, background, strong ? 0.28f : 0.16f);
            }
            Color darkBorder = HslToColor(hue, Math.Min(48, sat * 0.68), forTab ? 72 : 69);
            return BlendColor(darkBorder, background, strong ? 0.36f : (forTab ? 0.14f : 0.18f));
        }

        private void GetAccentPalette(out string primary, out string secondary, out string strong, out string ink)
        {
            bool light = BrowserLightTheme;
            switch (currentAccent)
            {
                case "black": primary = light ? "#27272a" : "#e4e4e7"; secondary = light ? "#52525b" : "#a1a1aa"; strong = light ? "#18181b" : "#d4d4d8"; ink = light ? "#ffffff" : "#09090b"; break;
                case "sky": primary = light ? "#0284c7" : "#38bdf8"; secondary = light ? "#0ea5e9" : "#22d3ee"; strong = light ? "#0369a1" : "#0ea5e9"; ink = light ? "#ffffff" : "#082f49"; break;
                case "teal": primary = light ? "#0f766e" : "#2dd4bf"; secondary = light ? "#14b8a6" : "#5eead4"; strong = light ? "#115e59" : "#14b8a6"; ink = light ? "#ffffff" : "#042f2e"; break;
                case "green": primary = light ? "#16a34a" : "#4ade80"; secondary = light ? "#22c55e" : "#86efac"; strong = light ? "#15803d" : "#22c55e"; ink = light ? "#ffffff" : "#052e16"; break;
                case "amber": primary = light ? "#d97706" : "#fbbf24"; secondary = light ? "#f59e0b" : "#fcd34d"; strong = light ? "#b45309" : "#f59e0b"; ink = light ? "#ffffff" : "#451a03"; break;
                case "orange": primary = light ? "#ea580c" : "#fb923c"; secondary = light ? "#f97316" : "#fdba74"; strong = light ? "#c2410c" : "#f97316"; ink = light ? "#ffffff" : "#431407"; break;
                case "red": primary = light ? "#dc2626" : "#f87171"; secondary = light ? "#ef4444" : "#fca5a5"; strong = light ? "#b91c1c" : "#ef4444"; ink = light ? "#ffffff" : "#450a0a"; break;
                case "pink": primary = light ? "#db2777" : "#f472b6"; secondary = light ? "#ec4899" : "#f9a8d4"; strong = light ? "#be185d" : "#ec4899"; ink = light ? "#ffffff" : "#500724"; break;
                case "violet": primary = light ? "#7c3aed" : "#a78bfa"; secondary = light ? "#8b5cf6" : "#c4b5fd"; strong = light ? "#6d28d9" : "#8b5cf6"; ink = light ? "#ffffff" : "#2e1065"; break;
                case "ru": primary = light ? "#9e1b32" : "#f2c14e"; secondary = light ? "#c22d45" : "#e8a33d"; strong = light ? "#7c1226" : "#d98e22"; ink = light ? "#ffffff" : "#2a1700"; break;
                case "jp": primary = light ? "#b43a25" : "#ef6a4c"; secondary = light ? "#d4553c" : "#f28f73"; strong = light ? "#8d2a1a" : "#d84f34"; ink = light ? "#ffffff" : "#210805"; break;
                case "cn": primary = light ? "#b3241c" : "#e8b84a"; secondary = light ? "#d43c33" : "#f1cf78"; strong = light ? "#8c1a15" : "#cf9a2a"; ink = light ? "#ffffff" : "#2a1400"; break;
                case "in": primary = light ? "#a34300" : "#ff9f1c"; secondary = light ? "#c95a10" : "#ffb84d"; strong = light ? "#7d3000" : "#e88a0c"; ink = light ? "#ffffff" : "#2a1600"; break;
                case "eg": primary = light ? "#1e4f8f" : "#e3b453"; secondary = light ? "#2f6bb0" : "#f0cb7a"; strong = light ? "#173c6e" : "#c9972f"; ink = light ? "#ffffff" : "#241800"; break;
                case "gr": primary = light ? "#0e5aa7" : "#f5f8fc"; secondary = light ? "#1e76c9" : "#b9ddff"; strong = light ? "#0a447e" : "#e2edf9"; ink = light ? "#ffffff" : "#0b2a4a"; break;
                case "it": primary = light ? "#a5462a" : "#f2c57c"; secondary = light ? "#c25d3c" : "#e9a45f"; strong = light ? "#7f321c" : "#d98f3f"; ink = light ? "#ffffff" : "#2a1404"; break;
                case "fr": primary = light ? "#1f3a6e" : "#e8d9a8"; secondary = light ? "#355991" : "#f4e8c1"; strong = light ? "#16294f" : "#cbb77c"; ink = light ? "#ffffff" : "#1b1b1f"; break;
                case "br": primary = light ? "#0e7a3f" : "#f7d154"; secondary = light ? "#1b9a55" : "#ffe27a"; strong = light ? "#0a5c2e" : "#e6b93b"; ink = light ? "#ffffff" : "#10240f"; break;
                case "mx": primary = light ? "#b3245a" : "#ff7b54"; secondary = light ? "#d63a72" : "#ffb26b"; strong = light ? "#8c1a45" : "#e85d3a"; ink = light ? "#ffffff" : "#2a0a02"; break;
                case "g1": primary = light ? "#007b9e" : "#38f6ff"; secondary = light ? "#c2188b" : "#ff3ec8"; strong = light ? "#005f7a" : "#22d3ee"; ink = light ? "#ffffff" : "#06131a"; break;
                case "g2": primary = light ? "#3f7a00" : "#b6ff3b"; secondary = light ? "#b5179c" : "#ff2ed1"; strong = light ? "#2e5c00" : "#8cff00"; ink = light ? "#ffffff" : "#0a1400"; break;
                case "g3": primary = light ? "#b23a2a" : "#ffd166"; secondary = light ? "#d95d45" : "#f4a261"; strong = light ? "#8f291d" : "#e9c46a"; ink = light ? "#ffffff" : "#2a1404"; break;
                case "g4": primary = light ? "#5a6b00" : "#d4ff00"; secondary = light ? "#7a8f00" : "#9dff00"; strong = light ? "#3f4a00" : "#b8e600"; ink = light ? "#ffffff" : "#101400"; break;
                case "g5": primary = light ? "#b0247b" : "#ff8ad8"; secondary = light ? "#0e8f83" : "#8fffe9"; strong = light ? "#7d1658" : "#ff5cc0"; ink = light ? "#ffffff" : "#2a0620"; break;
                case "g6": primary = light ? "#2b4a6b" : "#dbeafe"; secondary = light ? "#c25a00" : "#ff9e3d"; strong = light ? "#1e3550" : "#bfdbfe"; ink = light ? "#ffffff" : "#10151f"; break;
                case "g7": primary = light ? "#a80f16" : "#ff4d4d"; secondary = light ? "#3b0a0a" : "#ffffff"; strong = light ? "#7d0a0f" : "#e60000"; ink = light ? "#ffffff" : "#1a0000"; break;
                case "g8": primary = light ? "#0d47a1" : "#4da3ff"; secondary = light ? "#1976d2" : "#a5d8ff"; strong = light ? "#08306b" : "#2b7fff"; ink = light ? "#ffffff" : "#04101f"; break;
                case "g9": primary = light ? "#2f5d3b" : "#f5f3e7"; secondary = light ? "#8a7a00" : "#ffe066"; strong = light ? "#1e3f28" : "#e6e1cf"; ink = light ? "#ffffff" : "#0e1a13"; break;
                case "g10": primary = light ? "#b25a00" : "#ffb347"; secondary = light ? "#7c3aed" : "#c084fc"; strong = light ? "#8a4300" : "#ff8c42"; ink = light ? "#ffffff" : "#2a1000"; break;
                default: primary = light ? "#2563eb" : "#60a5fa"; secondary = light ? "#3b82f6" : "#38bdf8"; strong = light ? "#1d4ed8" : "#3b82f6"; ink = light ? "#ffffff" : "#06152f"; break;
            }
        }

        private void GetAccentPair(out string primary, out string secondary)
        {
            string strong, ink;
            GetAccentPalette(out primary, out secondary, out strong, out ink);
        }

        private Color BrowserAccentColor { get { string p, s; GetAccentPair(out p, out s); return ColorFromHex(p, Color.FromArgb(59, 130, 246)); } }
        private Color BrowserAccentSecondary { get { string p, s; GetAccentPair(out p, out s); return ColorFromHex(s, Color.FromArgb(56, 189, 248)); } }
        private Color BrowserBarColor { get { return BrowserLightTheme ? ThemeLightColor(0.94, 91.2) : ThemeDarkColor(1, 0.95); } }
        private Color BrowserFieldColor { get { return BrowserLightTheme ? ThemeLightColor(0.55, 98.6) : ThemeDarkColor(2, 0.88); } }
        private Color BrowserPanelColor { get { return BrowserLightTheme ? ThemeLightColor(0.55, 93.8) : ThemeDarkColor(0, 1.0); } }
        private Color BrowserControlColor { get { return BrowserLightTheme ? ThemeLightColor(0.72, 96.2) : ThemeDarkColor(3, 0.86); } }
        private Color BrowserControlBorder { get { return ThemeBorderColor(BrowserFieldColor, false, false); } }
        private Color BrowserTextColor { get { return ThemeTextColor(false); } }
        private Color BrowserMutedColor { get { return ThemeTextColor(true); } }
        private static Color BlendColor(Color foreground, Color background, float foregroundAmount)
        {
            float a = Math.Max(0f, Math.Min(1f, foregroundAmount));
            return Color.FromArgb(255,
                (int)Math.Round(foreground.R * a + background.R * (1f - a)),
                (int)Math.Round(foreground.G * a + background.G * (1f - a)),
                (int)Math.Round(foreground.B * a + background.B * (1f - a)));
        }

        private Color BrowserActiveTabColor { get { return BlendColor(BrowserAccentColor, BrowserPanelColor, BrowserLightTheme ? 0.16f : 0.26f); } }
        private Color BrowserAccentPlusHover { get { return BlendColor(BrowserAccentColor, BrowserControlColor, BrowserLightTheme ? 0.34f : 0.30f); } }
        private Color BrowserTabColor { get { return BrowserLightTheme ? ThemeLightColor(0.7, 92.5) : ThemeDarkColor(3, 0.86); } }
        private Color BrowserTabBorder { get { return ThemeBorderColor(BrowserTabColor, false, true); } }
        private Color BrowserActiveTabText { get { return BrowserLightTheme ? ThemeTextColor(false) : Color.White; } }
        private Color BrowserHoverOverlay { get { return BrowserLightTheme ? Color.FromArgb(16, 15, 23, 42) : Color.FromArgb(24, 255, 255, 255); } }
        private Color BrowserNoticeColor { get { return BrowserLightTheme ? BlendColor(BrowserAccentColor, BrowserControlColor, 0.1f) : BlendColor(BrowserAccentColor, BrowserPanelColor, 0.14f); } }

        private string BrowserUiFontFamily
        {
            get
            {
                switch (currentAccent)
                {
                    case "black": return "Bahnschrift";
                    case "sky": return "Candara";
                    case "teal": return "Verdana";
                    case "green": return "Consolas";
                    case "amber": return "Georgia";
                    case "orange": return "Trebuchet MS";
                    case "pink": return "Bahnschrift";
                    case "ru": return "Segoe UI";
                    case "jp": return "Georgia";
                    case "cn": return "Segoe UI";
                    case "in": return "Trebuchet MS";
                    case "eg": return "Georgia";
                    case "gr": return "Segoe UI";
                    case "it": return "Georgia";
                    case "fr": return "Georgia";
                    case "br": return "Trebuchet MS";
                    case "mx": return "Trebuchet MS";
                    case "g1": return "Bahnschrift";
                    case "g2": return "Bahnschrift";
                    case "g3": return "Trebuchet MS";
                    case "g4": return "Bahnschrift";
                    case "g5": return "Trebuchet MS";
                    case "g6": return "Bahnschrift";
                    case "g7": return "Bahnschrift";
                    case "g8": return "Bahnschrift";
                    case "g9": return "Comic Sans MS";
                    case "g10": return "Bahnschrift";
                    default: return "Segoe UI";
                }
            }
        }

        private float BrowserControlCornerRadius
        {
            get
            {
                switch (currentAccent)
                {
                    case "black": return 4F;
                    case "sky": return 8F;
                    case "teal": return 18F;
                    case "green": return 2F;
                    case "amber": return 3F;
                    case "orange": return 999F;
                    case "red": return 6F;
                    case "pink": return 999F;
                    case "violet": return 14F;
                    case "ru": return 10F;
                    case "jp": return 3F;
                    case "cn": return 6F;
                    case "in": return 12F;
                    case "eg": return 2F;
                    case "gr": return 12F;
                    case "it": return 10F;
                    case "fr": return 4F;
                    case "br": return 999F;
                    case "mx": return 8F;
                    case "g1": return 10F;
                    case "g2": return 999F;
                    case "g3": return 6F;
                    case "g4": return 2F;
                    case "g5": return 16F;
                    case "g6": return 6F;
                    case "g7": return 0F;
                    case "g8": return 12F;
                    case "g9": return 18F;
                    case "g10": return 999F;
                    default: return 11F;
                }
            }
        }

        private float BrowserTabCornerRadius { get { return BrowserControlCornerRadius; } }

        private int BrowserBorderThickness
        {
            get
            {
                return (currentAccent == "teal" || currentAccent == "orange" || currentAccent == "red"
                    || currentAccent == "ru" || currentAccent == "cn" || currentAccent == "eg"
                    || currentAccent == "gr" || currentAccent == "br" || currentAccent == "mx"
                    || currentAccent == "g1" || currentAccent == "g2" || currentAccent == "g3"
                    || currentAccent == "g4" || currentAccent == "g6" || currentAccent == "g7"
                    || currentAccent == "g8" || currentAccent == "g9" || currentAccent == "g10") ? 2 : 1;
            }
        }

        private float BrowserLineWidth
        {
            get { return currentAccent == "pink" ? 1.5F : BrowserBorderThickness; }
        }

        private Font BrowserUiFont(float size, FontStyle style)
        {
            return new Font(BrowserUiFontFamily, size * browserScale, style);
        }

        private int BrowserPx(float value)
        {
            return Math.Max(1, (int)Math.Round(value * browserScale));
        }

        private float GetBrowserDpiScale()
        {
            try
            {
                using (Graphics graphics = CreateGraphics())
                {
                    float scale = graphics.DpiX / 96f;
                    if (scale < 1f) scale = 1f;
                    if (scale > 3f) scale = 3f;
                    return scale;
                }
            }
            catch
            {
                return 1f;
            }
        }

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr SendMessage(IntPtr hWnd, int msg, IntPtr wParam, string lParam);

        private Button CreateBrowserButton(string text, string tip)
        {
            RoundedButton button = new RoundedButton();
            button.CornerRadius = BrowserPx(BrowserControlCornerRadius);
            button.BorderColor = BrowserControlBorder;
            button.BorderThickness = BrowserBorderThickness;
            button.Text = text;
            button.Dock = DockStyle.Fill;
            button.FlatStyle = FlatStyle.Flat;
            button.UseVisualStyleBackColor = false;
            button.FlatAppearance.BorderSize = 0;
            button.FlatAppearance.MouseOverBackColor = Color.FromArgb(28, 42, 64);
            button.FlatAppearance.MouseDownBackColor = Color.FromArgb(38, 58, 88);
            button.BackColor = BrowserControlColor;
            button.ForeColor = BrowserTextColor;
            button.Font = new Font("Segoe UI Symbol", 11.5F * browserScale, FontStyle.Regular);
            button.Cursor = Cursors.Hand;
            button.Margin = new Padding(BrowserPx(2F));
            button.TabStop = false;
            if (browserToolTip != null) browserToolTip.SetToolTip(button, tip);
            return button;
        }

        private void BuildBrowserUi()
        {
            if (browserPanel != null) return;
            browserScale = GetBrowserDpiScale();
            browserPanel = new Panel();
            browserPanel.BackColor = BrowserPanelColor;
            browserPanel.BorderStyle = BorderStyle.FixedSingle;
            browserPanel.Visible = false;

            TableLayoutPanel root = new TableLayoutPanel();
            browserRoot = root;
            root.Dock = DockStyle.Fill;
            root.Margin = new Padding(0);
            root.Padding = new Padding(0);
            root.ColumnCount = 1;
            root.RowCount = 4;
            root.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, BrowserPx(54F)));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, BrowserPx(40F)));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, 0F));
            root.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));

            TableLayoutPanel toolbar = new TableLayoutPanel();
            browserToolbarPanel = toolbar;
            toolbar.Dock = DockStyle.Fill;
            toolbar.BackColor = BrowserBarColor;
            toolbar.Margin = new Padding(0);
            toolbar.Padding = new Padding(BrowserPx(8F), BrowserPx(7F), BrowserPx(8F), BrowserPx(7F));
            toolbar.ColumnCount = 10;
            toolbar.RowCount = 1;
            toolbar.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
            for (int i = 0; i < 4; i++)
            {
                toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(44F)));
            }
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(98F)));
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(52F)));
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(52F)));
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(44F)));
            toolbar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(44F)));

            browserToolTip = new ToolTip();
            browserBack = CreateBrowserButton("←", "Назад");
            browserBack.AccessibleName = "Назад";
            browserForward = CreateBrowserButton("→", "Вперёд");
            browserForward.AccessibleName = "Вперёд";
            browserReload = CreateBrowserButton("⟳", "Обновить страницу");
            browserReload.AccessibleName = "Обновить страницу";
            browserHome = CreateBrowserButton("⌂", "Стартовая страница");
            browserHome.AccessibleName = "Стартовая страница";
            browserGo = CreateBrowserButton("Перейти", "Перейти по адресу или выполнить поиск");
            browserGo.Font = BrowserUiFont(9.5F, FontStyle.Regular);
            browserGo.AccessibleName = "Перейти";
            browserMinimize = CreateBrowserButton("—", "Свернуть браузер");
            browserMinimize.AccessibleName = "Свернуть браузер";
            browserMinimize.Font = new Font("Segoe UI Symbol", 12F * browserScale, FontStyle.Regular);
            browserClose = CreateBrowserButton("✕", "Закрыть браузер");
            browserClose.AccessibleName = "Закрыть браузер";
            browserExtensionsButton = CreateBrowserButton("🧩", "Установить расширение (ZIP, CRX или manifest.json)");
            browserExtensionsButton.AccessibleName = "Расширения";
            browserExtensionsButton.Click += delegate { OpenBrowserExtensionStore(); };
            browserInstalledExtensionsButton = CreateBrowserButton("☰", "Установленные расширения");
            browserInstalledExtensionsButton.AccessibleName = "Установленные расширения";
            browserInstalledExtensionsButton.Font = new Font("Segoe UI Symbol", 11F * browserScale, FontStyle.Regular);
            browserInstalledExtensionsButton.Click += delegate { OpenInstalledExtensions(); };

            RoundedPanel addressWrap = new RoundedPanel();
            browserAddressWrap = addressWrap;
            addressWrap.CornerRadius = BrowserPx(BrowserControlCornerRadius);
            addressWrap.BorderThickness = BrowserBorderThickness;
            addressWrap.BorderColor = BrowserControlBorder;
            addressWrap.BackColor = BrowserFieldColor;
            addressWrap.Dock = DockStyle.Fill;
            addressWrap.Margin = new Padding(BrowserPx(5F), BrowserPx(2F), BrowserPx(5F), BrowserPx(2F));
            addressWrap.Padding = new Padding(BrowserPx(10F), BrowserPx(5F), BrowserPx(10F), BrowserPx(5F));

            browserAddress = new TextBox();
            browserAddress.Dock = DockStyle.Fill;
            browserAddress.AutoSize = false;
            browserAddress.BorderStyle = BorderStyle.None;
            browserAddress.BackColor = BrowserFieldColor;
            browserAddress.ForeColor = BrowserTextColor;
            browserAddress.Font = BrowserUiFont(10F, FontStyle.Regular);
            browserAddress.Margin = new Padding(0);
            browserAddress.AccessibleName = "Адресная строка";
            addressWrap.Controls.Add(browserAddress);
            browserAddress.KeyDown += delegate(object sender, KeyEventArgs e)
            {
                if (e.KeyCode == Keys.Enter)
                {
                    e.SuppressKeyPress = true;
                    e.Handled = true;
                    NavigateBrowserFromAddress();
                }
                else if (e.KeyCode == Keys.Escape)
                {
                    e.SuppressKeyPress = true;
                    e.Handled = true;
                    CloseBrowser();
                }
            };

            browserBack.Click += delegate { BrowserGoBack(); };
            browserForward.Click += delegate { BrowserGoForward(); };
            browserReload.Click += delegate { BrowserReloadPage(); };
            browserHome.Click += delegate { BrowserGoHome(); };
            browserGo.Click += delegate { NavigateBrowserFromAddress(); };
            browserMinimize.Click += delegate { ToggleBrowserMinimized(); };
            browserClose.Click += delegate { CloseBrowser(); };

            toolbar.Controls.Add(browserBack, 0, 0);
            toolbar.Controls.Add(browserForward, 1, 0);
            toolbar.Controls.Add(browserReload, 2, 0);
            toolbar.Controls.Add(browserHome, 3, 0);
            toolbar.Controls.Add(addressWrap, 4, 0);
            toolbar.Controls.Add(browserGo, 5, 0);
            toolbar.Controls.Add(browserInstalledExtensionsButton, 6, 0);
            toolbar.Controls.Add(browserExtensionsButton, 7, 0);
            toolbar.Controls.Add(browserMinimize, 8, 0);
            toolbar.Controls.Add(browserClose, 9, 0);

            TableLayoutPanel tabStrip = new TableLayoutPanel();
            browserTabStripPanel = tabStrip;
            tabStrip.Dock = DockStyle.Fill;
            tabStrip.Margin = new Padding(0);
            tabStrip.Padding = new Padding(BrowserPx(6F), BrowserPx(4F), BrowserPx(6F), BrowserPx(4F));
            tabStrip.BackColor = BrowserBarColor;
            tabStrip.ColumnCount = 1;
            tabStrip.RowCount = 1;
            tabStrip.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
            tabStrip.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));

            browserTabsBar = new BrowserTabStrip(this);
            browserNewTabButton = null;
            browserPinTabButton = null;
            tabStrip.Controls.Add(browserTabsBar, 0, 0);

            browserNotice = new Panel();
            browserNotice.Dock = DockStyle.Fill;
            browserNotice.Margin = new Padding(0);
            browserNotice.Padding = new Padding(BrowserPx(12F), 0, BrowserPx(8F), 0);
            browserNotice.BackColor = BrowserNoticeColor;
            browserNotice.Visible = false;

            TableLayoutPanel noticeLayout = new TableLayoutPanel();
            noticeLayout.Dock = DockStyle.Fill;
            noticeLayout.Margin = new Padding(0);
            noticeLayout.Padding = new Padding(0);
            noticeLayout.ColumnCount = 3;
            noticeLayout.RowCount = 1;
            noticeLayout.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
            noticeLayout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            noticeLayout.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(184F)));
            noticeLayout.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(40F)));

            browserNoticeLabel = new Label();
            browserNoticeLabel.Dock = DockStyle.Fill;
            browserNoticeLabel.TextAlign = ContentAlignment.MiddleLeft;
            browserNoticeLabel.AutoEllipsis = true;
            browserNoticeLabel.ForeColor = TextColor;
            browserNoticeLabel.BackColor = Color.Transparent;
            browserNoticeLabel.Font = new Font("Segoe UI", 9.5F * browserScale, FontStyle.Regular);

            browserNoticeAction = CreateBrowserButton("", "Действие");
            browserNoticeAction.Dock = DockStyle.Fill;
            browserNoticeAction.Font = new Font("Segoe UI", 9.5F * browserScale, FontStyle.Bold);
            browserNoticeAction.Margin = new Padding(BrowserPx(8F), BrowserPx(8F), BrowserPx(4F), BrowserPx(8F));
            browserNoticeAction.Click += async (sender, args) =>
            {
                await RunBrowserNoticeActionAsync();
            };

            browserNoticeDismiss = CreateBrowserButton("✕", "Скрыть подсказку");
            browserNoticeDismiss.Dock = DockStyle.Fill;
            browserNoticeDismiss.Font = new Font("Segoe UI", 10F * browserScale, FontStyle.Regular);
            browserNoticeDismiss.Margin = new Padding(BrowserPx(4F), BrowserPx(8F), 0, BrowserPx(8F));
            browserNoticeDismiss.Click += delegate
            {
                browserProbeGeneration++;
                HideBrowserNotice();
            };

            noticeLayout.Controls.Add(browserNoticeLabel, 0, 0);
            noticeLayout.Controls.Add(browserNoticeAction, 1, 0);
            noticeLayout.Controls.Add(browserNoticeDismiss, 2, 0);
            browserNotice.Controls.Add(noticeLayout);

            browserHost = new Panel();
            browserHost.Dock = DockStyle.Fill;
            browserHost.Margin = new Padding(0);
            browserHost.BackColor = BrowserPanelColor;

            browserLoadingLabel = new Label();
            browserLoadingLabel.Dock = DockStyle.Fill;
            browserLoadingLabel.TextAlign = ContentAlignment.MiddleCenter;
            browserLoadingLabel.ForeColor = BrowserTextColor;
            browserLoadingLabel.BackColor = BrowserPanelColor;
            browserLoadingLabel.Font = new Font("Segoe UI", 12F * browserScale, FontStyle.Regular);
            browserLoadingLabel.Text = "Запуск встроенного браузера…";
            browserHost.Controls.Add(browserLoadingLabel);

            root.Controls.Add(toolbar, 0, 0);
            root.Controls.Add(tabStrip, 0, 1);
            root.Controls.Add(browserNotice, 0, 2);
            root.Controls.Add(browserHost, 0, 3);
            browserPanel.Controls.Add(root);
            Controls.Add(browserPanel);

            browserBack.Enabled = false;
            browserForward.Enabled = false;

            try
            {
                // Подсказка в пустой адресной строке (EM_SETCUEBANNER).
                SendMessage(browserAddress.Handle, 0x1501, new IntPtr(1), "Поиск в Яндексе или адрес сайта");
            }
            catch { }
            ApplyNativeBrowserLanguage();
            ApplyNativeBrowserTheme();
        }

        /* ------------------------- Подсказки VPN в браузере ------------------------- */

        private void ShowBrowserNotice(string text, string actionText, string actionKind)
        {
            if (browserNotice == null) return;
            browserNoticeLabel.Text = text ?? "";
            browserNoticeActionKind = actionKind ?? "";
            browserNoticeAction.Visible = !string.IsNullOrEmpty(browserNoticeActionKind);
            browserNoticeAction.Text = actionText ?? "";
            browserNoticeAction.Enabled = true;
            browserNoticeDismiss.Enabled = true;
            browserNotice.Visible = true;
            if (browserRoot != null && browserRoot.RowStyles.Count > 2)
            {
                browserRoot.RowStyles[2].Height = BrowserPx(48F);
                browserRoot.PerformLayout();
            }
            browserNotice.BringToFront();
            NativeLog("Browser notice: [" + browserNoticeActionKind + "] " + text);
        }

        private void HideBrowserNotice()
        {
            if (browserNotice == null) return;
            browserNotice.Visible = false;
            browserNoticeActionKind = "";
            if (browserRoot != null && browserRoot.RowStyles.Count > 2)
            {
                browserRoot.RowStyles[2].Height = 0F;
                browserRoot.PerformLayout();
            }
        }

        private async System.Threading.Tasks.Task RunBrowserNoticeActionAsync()
        {
            string kind = browserNoticeActionKind;
            if (kind == "reload")
            {
                HideBrowserNotice();
                BrowserReloadPage();
                return;
            }
            if (kind != "vpn-start" && kind != "vpn-stop") return;
            browserNoticeAction.Enabled = false;
            browserNoticeDismiss.Enabled = false;
            browserNoticeLabel.Text = kind == "vpn-start" ? "Включаю WorkSvpn…" : "Отключаю WorkSvpn…";
            string endpoint = kind == "vpn-start" ? "api/vpn/start" : "api/vpn/stop";
            string address = baseUrl + endpoint;
            string body = await System.Threading.Tasks.Task.Run(() => HttpPostJson(address, "{}", 15000));
            bool ok = false;
            if (!string.IsNullOrEmpty(body))
            {
                bool running = JsonFlag(body, "running");
                ok = kind == "vpn-start" ? running : (!running && JsonFlag(body, "ok"));
            }
            if (!browserOpen) return;
            browserNoticeAction.Enabled = true;
            browserNoticeDismiss.Enabled = true;
            if (!ok)
            {
                browserNoticeActionKind = kind;
                browserNoticeAction.Text = "Повторить";
                browserNoticeLabel.Text = kind == "vpn-start"
                    ? "Не удалось включить WorkSvpn. Проверьте журнал WorkSvpn."
                    : "Не удалось отключить WorkSvpn.";
                return;
            }
            SendClientMessage("aiw-vpn-changed");
            HideBrowserNotice();
            BrowserReloadPage();
        }

        private bool IsBrowserLocalUrl(string uri)
        {
            try
            {
                Uri sourceUri;
                Uri baseUri;
                if (Uri.TryCreate(uri, UriKind.Absolute, out sourceUri) &&
                    !string.IsNullOrEmpty(baseUrl) &&
                    Uri.TryCreate(baseUrl, UriKind.Absolute, out baseUri))
                {
                    return string.Equals(sourceUri.Scheme, baseUri.Scheme, StringComparison.OrdinalIgnoreCase) &&
                           string.Equals(sourceUri.Host, baseUri.Host, StringComparison.OrdinalIgnoreCase) &&
                           sourceUri.Port == baseUri.Port;
                }
            }
            catch { }
            return false;
        }

        private bool IsBrowserExternalHttp(string uri)
        {
            Uri parsed;
            if (!Uri.TryCreate(uri ?? "", UriKind.Absolute, out parsed)) return false;
            if (parsed.Scheme != Uri.UriSchemeHttp && parsed.Scheme != Uri.UriSchemeHttps) return false;
            if (parsed.IsLoopback || IsBrowserLocalUrl(uri)) return false;
            return true;
        }

        private async System.Threading.Tasks.Task<bool> IsVpnRunningAsync()
        {
            string address = baseUrl + "api/vpn/status";
            string body = await System.Threading.Tasks.Task.Run(() => HttpGetText(address, 2500));
            return JsonFlag(body, "running");
        }

        private async System.Threading.Tasks.Task<bool> BrowserDocumentLooksLoadedAsync()
        {
            try
            {
                if (browserWebView == null || browserWebView.CoreWebView2 == null) return false;
                string script =
                    "(function(){try{var t=(document.title||'').trim();var h=(location.hostname||'').toLowerCase();" +
                    "var b=((document.body&&document.body.innerText)||'').replace(/\\s+/g,' ').trim();" +
                    "if(!t)return false;if(t.toLowerCase()===h||t.toLowerCase()==='www.'+h)return false;" +
                    "if(b.length<20)return false;" +
                    "if(/ERR_[A-Z_]+|не удается получить доступ|не удаётся получить доступ|this site can.t be reached|сайт не отвечает|время ожидания/i.test(b))return false;" +
                    "return true;}catch(e){return false;}})()";
                string result = await browserWebView.CoreWebView2.ExecuteScriptAsync(script);
                return !string.IsNullOrEmpty(result) && result.IndexOf("true", StringComparison.OrdinalIgnoreCase) >= 0;
            }
            catch
            {
                return false;
            }
        }

        private async void StartSlowBrowserNavigationWatch(int generation, string url)
        {
            try
            {
                await System.Threading.Tasks.Task.Delay(6000);
                if (!browserOpen || generation != browserProbeGeneration || generation != browserPendingNavGeneration) return;
                bool vpnRunning = await IsVpnRunningAsync();
                if (!browserOpen || generation != browserProbeGeneration || generation != browserPendingNavGeneration || !vpnRunning) return;
                NativeLog("Browser navigation is slow, probing VPN impact: " + url);
                await ProbeBrowserPageAsync(url, false, generation);
            }
            catch { }
        }

        private async System.Threading.Tasks.Task ProbeBrowserPageAsync(string url, bool failed, int generation)
        {
            if (string.IsNullOrEmpty(url)) return;
            if (failed)
            {
                ShowBrowserNotice("Страница не загрузилась. Проверяю связь напрямую и через WorkSvpn…", "", "");
            }
            string address = baseUrl + "api/browser/probe?url=" + Uri.EscapeDataString(url);
            string json = await System.Threading.Tasks.Task.Run(() => HttpGetText(address, 30000));
            if (!browserOpen || generation != browserProbeGeneration) return;
            if (string.IsNullOrEmpty(json) || !JsonFlag(json, "ok"))
            {
                if (failed) ShowBrowserNotice("Не удалось проверить доступность страницы. Попробуйте обновить её ещё раз.", "Повторить", "reload");
                return;
            }
            bool vpnRunning = JsonFlag(json, "vpnRunning");
            bool directOk = JsonFlag(json, "directOk");
            bool vpnOk = JsonFlag(json, "vpnOk");
            int directMs = JsonNumber(json, "directMs");
            int vpnMs = JsonNumber(json, "vpnMs");
            string recommendation = JsonText(json, "recommendation");
            if (recommendation == "enable_vpn")
            {
                string text = !directOk
                    ? "Страница не открылась напрямую. Через WorkSvpn доступна" + (vpnMs > 0 ? " (~" + vpnMs + " мс)" : "") + ". Включить VPN?"
                    : "Через WorkSvpn эта страница быстрее" + (vpnMs > 0 ? " (~" + vpnMs + " мс)" : "") + ", напрямую" + (directMs > 0 ? " (~" + directMs + " мс)" : "") + ". Включить VPN?";
                ShowBrowserNotice(text, "Включить VPN", "vpn-start");
                return;
            }
            if (recommendation == "disable_vpn")
            {
                string text = !vpnOk
                    ? "Через WorkSvpn страница не открывается, а напрямую доступна" + (directMs > 0 ? " (~" + directMs + " мс)" : "") + ". Отключить VPN?"
                    : "WorkSvpn замедляет эту страницу: напрямую" + (directMs > 0 ? " ~" + directMs + " мс" : "") + ", через VPN" + (vpnMs > 0 ? " ~" + vpnMs + " мс" : "") + ". Отключить VPN?";
                ShowBrowserNotice(text, "Отключить VPN", "vpn-stop");
                return;
            }
            if (failed)
            {
                string text;
                if (!directOk && !vpnOk) text = "Страница недоступна ни напрямую, ни через WorkSvpn. Проверьте адрес или соединение с интернетом.";
                else if (vpnRunning && !vpnOk) text = "Страница не открылась через WorkSvpn. Напрямую она тоже недоступна.";
                else if (!vpnRunning && !vpnOk) text = "Страница не открылась напрямую, и проверка через WorkSvpn не помогла.";
                else if (!directOk && vpnOk) text = "Напрямую страница недоступна. WorkSvpn отвечает, но страница не загрузилась — попробуйте обновить.";
                else text = "Страница не открылась. Проверьте адрес или соединение.";
                ShowBrowserNotice(text, "Повторить", "reload");
            }
            else
            {
                HideBrowserNotice();
            }
        }

        /* ------------------------- Язык нативной оболочки браузера ------------------------- */

        private string NativeT(string ru, string en, string de, string fr, string zh, string ja)
        {
            switch (currentLanguage)
            {
                case "en": return en;
                case "de": return de;
                case "fr": return fr;
                case "zh": return zh;
                case "ja": return ja;
                default: return ru;
            }
        }

        private void ApplyBrowserControlTheme(Control control)
        {
            if (control == null) return;
            RoundedButton button = control as RoundedButton;
            if (button != null)
            {
                button.CornerRadius = BrowserPx(BrowserControlCornerRadius);
                button.BorderThickness = BrowserBorderThickness;
                if (ReferenceEquals(button, browserGo)) button.Font = BrowserUiFont(9.5F, FontStyle.Regular);
                button.BackColor = BrowserControlColor;
                button.ForeColor = BrowserTextColor;
                button.BorderColor = BrowserControlBorder;
                button.Invalidate();
            }
            foreach (Control child in control.Controls) ApplyBrowserControlTheme(child);
        }

        private void ApplyNativeBrowserTheme()
        {
            if (browserPanel == null) return;
            browserPanel.BackColor = BrowserPanelColor;
            if (browserToolbarPanel != null)
            {
                browserToolbarPanel.BackColor = BrowserBarColor;
                for (int i = 0; i < browserToolbarPanel.Controls.Count; i++)
                {
                    Control child = browserToolbarPanel.Controls[i];
                    if (!ReferenceEquals(child, browserAddressWrap)) ApplyBrowserControlTheme(child);
                }
                browserToolbarPanel.Invalidate(true);
            }
            if (browserTabStripPanel != null) browserTabStripPanel.BackColor = BrowserBarColor;
            if (browserTabsBar != null)
            {
                browserTabsBar.ApplyTheme();
            }
            if (browserAddressWrap != null)
            {
                browserAddressWrap.CornerRadius = BrowserPx(BrowserControlCornerRadius);
                browserAddressWrap.BorderThickness = BrowserBorderThickness;
                browserAddressWrap.BackColor = BrowserFieldColor;
                browserAddressWrap.BorderColor = BrowserControlBorder;
                browserAddressWrap.Invalidate();
            }
            if (browserAddress != null)
            {
                browserAddress.BackColor = BrowserFieldColor;
                browserAddress.ForeColor = BrowserTextColor;
                browserAddress.Font = BrowserUiFont(10F, FontStyle.Regular);
            }
            if (browserHost != null) browserHost.BackColor = BrowserPanelColor;
            if (browserLoadingLabel != null)
            {
                browserLoadingLabel.BackColor = BrowserPanelColor;
                browserLoadingLabel.ForeColor = BrowserTextColor;
                browserLoadingLabel.Font = BrowserUiFont(12F, FontStyle.Regular);
            }
            if (browserNotice != null)
            {
                browserNotice.BackColor = BrowserNoticeColor;
                browserNoticeLabel.ForeColor = BrowserTextColor;
                ApplyBrowserControlTheme(browserNotice);
            }
            if (browserExtensionsPanel != null)
            {
                if (extensionsPanelOpen) HideInstalledExtensionsPanel();
                try { browserPanel.Controls.Remove(browserExtensionsPanel); browserExtensionsPanel.Dispose(); } catch { }
                browserExtensionsPanel = null;
                extensionsItemsPanel = null;
                extensionsPanelHint = null;
                extensionsAnimTimer = null;
                extensionsPanelOpen = false;
            }
            string accentPrimary, accentSecondary, accentStrong, accentInk;
            GetAccentPalette(out accentPrimary, out accentSecondary, out accentStrong, out accentInk);
            string js = "try{"
                + "localStorage.setItem('aiw_theme','" + currentTheme + "');"
                + "localStorage.setItem('aiw_palette','" + currentAccent + "');"
                + "localStorage.setItem('aiw_accent_css','" + accentPrimary + "');"
                + "localStorage.setItem('aiw_accent2_css','" + accentSecondary + "');"
                + "localStorage.setItem('aiw_accent_strong_css','" + accentStrong + "');"
                + "localStorage.setItem('aiw_accent_ink_css','" + accentInk + "');"
                + "document.documentElement.dataset.theme='" + currentTheme + "';"
                + "document.documentElement.dataset.palette='" + currentAccent + "';"
                + "document.documentElement.style.setProperty('--accent','" + accentPrimary + "');"
                + "document.documentElement.style.setProperty('--accent-2','" + accentSecondary + "');"
                + "document.documentElement.style.setProperty('--accent-strong','" + accentStrong + "');"
                + "document.documentElement.style.setProperty('--accent-ink','" + accentInk + "');"
                + "if(typeof window.aiwRefreshBrowserTheme==='function'){window.aiwRefreshBrowserTheme();}"
                + "}catch(e){}";
            for (int i = 0; i < browserTabs.Count; i++)
            {
                BrowserTabInfo tab = browserTabs[i];
                try
                {
                    if (tab.View != null && tab.View.CoreWebView2 != null && IsBrowserLocalUrl(tab.View.CoreWebView2.Source))
                    {
                        tab.View.CoreWebView2.ExecuteScriptAsync(js);
                    }
                }
                catch { }
            }
        }

        private void ApplyNativeBrowserLanguage()
        {
            if (browserToolTip == null) return;
            string address = NativeT("Адресная строка", "Address bar", "Adressleiste", "Barre d'adresse", "地址栏", "アドレスバー");
            browserBack.AccessibleName = NativeT("Назад", "Back", "Zurück", "Précédent", "后退", "戻る");
            browserForward.AccessibleName = NativeT("Вперёд", "Forward", "Vorwärts", "Suivant", "前进", "進む");
            browserReload.AccessibleName = NativeT("Обновить страницу", "Reload", "Aktualisieren", "Actualiser", "刷新", "更新");
            browserHome.AccessibleName = NativeT("Стартовая страница", "Home", "Startseite", "Accueil", "主页", "ホーム");
            browserAddress.AccessibleName = address;
            browserGo.Text = NativeT("Перейти", "Go", "Los", "Aller", "前往", "移動");
            browserGo.AccessibleName = browserGo.Text;
            browserClose.AccessibleName = NativeT("Закрыть браузер", "Close browser", "Browser schließen", "Fermer le navigateur", "关闭浏览器", "ブラウザを閉じる");
            ApplyBrowserMinimizeText();
            browserExtensionsButton.AccessibleName = NativeT("Расширения", "Extensions", "Erweiterungen", "Extensions", "扩展", "拡張機能");
            browserToolTip.SetToolTip(browserBack, browserBack.AccessibleName);
            browserToolTip.SetToolTip(browserForward, browserForward.AccessibleName);
            browserToolTip.SetToolTip(browserReload, browserReload.AccessibleName);
            browserToolTip.SetToolTip(browserHome, browserHome.AccessibleName);
            browserToolTip.SetToolTip(browserGo, NativeT("Перейти по адресу или выполнить поиск", "Go to address or search", "Adresse öffnen oder suchen", "Aller à l'adresse ou rechercher", "前往地址或搜索", "URL を開く・検索"));
            browserToolTip.SetToolTip(browserClose, browserClose.AccessibleName);
            browserToolTip.SetToolTip(browserExtensionsButton, NativeT("Установить расширение Chromium (ZIP, CRX или manifest.json)", "Install Chromium extension (ZIP, CRX or manifest.json)", "Chromium-Erweiterung installieren (ZIP, CRX oder manifest.json)", "Installer une extension Chromium (ZIP, CRX ou manifest.json)", "安装 Chromium 扩展（ZIP、CRX 或 manifest.json）", "Chromium 拡張機能をインストール（ZIP・CRX・manifest.json）"));
            browserInstalledExtensionsButton.AccessibleName = NativeT("Установленные расширения", "Installed extensions", "Installierte Erweiterungen", "Extensions installées", "已安装的扩展", "インストール済み拡張機能");
            browserToolTip.SetToolTip(browserInstalledExtensionsButton, browserInstalledExtensionsButton.AccessibleName);
            try
            {
                if (browserAddress != null && browserAddress.IsHandleCreated)
                {
                    SendMessage(browserAddress.Handle, 0x1501, new IntPtr(1), NativeT("Поиск в Яндексе или адрес сайта", "Search Yandex or enter a site address", "Yandex-Suche oder Website-Adresse", "Rechercher sur Yandex ou saisir une adresse", "在 Yandex 搜索或输入网址", "Yandex 検索またはサイトの URL"));
                }
            }
            catch { }
            RenderBrowserTabs();
        }

        /* ------------------------- Вкладки встроенного браузера ------------------------- */

        private BrowserTabInfo ActiveBrowserTab
        {
            get
            {
                if (browserActiveTab < 0 || browserActiveTab >= browserTabs.Count) return null;
                return browserTabs[browserActiveTab];
            }
        }

        private static string TruncateTabTitle(string text, int maxLength)
        {
            string value = (text ?? "").Trim();
            if (value.Length <= maxLength) return value;
            return value.Substring(0, Math.Max(1, maxLength - 1)) + "…";
        }

        private BrowserTabInfo FindBrowserTabByCore(object sender)
        {
            CoreWebView2 core = sender as CoreWebView2;
            if (core == null) return null;
            for (int i = 0; i < browserTabs.Count; i++)
            {
                BrowserTabInfo tab = browserTabs[i];
                if (tab.View != null && tab.View.CoreWebView2 != null && ReferenceEquals(tab.View.CoreWebView2, core)) return tab;
            }
            return null;
        }

        private void SaveActiveBrowserTabState()
        {
            try
            {
                BrowserTabInfo tab = ActiveBrowserTab;
                if (tab == null || browserWebView == null || browserWebView.CoreWebView2 == null) return;
                string source = browserWebView.CoreWebView2.Source;
                if (!string.IsNullOrEmpty(source) && !source.Equals("about:blank", StringComparison.OrdinalIgnoreCase)) tab.Url = source;
                if (!tab.CustomTitle)
                {
                    string title = browserWebView.CoreWebView2.DocumentTitle;
                    if (!string.IsNullOrEmpty(title)) tab.Title = title;
                }
            }
            catch { }
        }

        private void DisposeBrowserTabView(BrowserTabInfo tab)
        {
            if (tab == null || tab.View == null) return;
            try
            {
                browserHost.Controls.Remove(tab.View);
                tab.View.Dispose();
            }
            catch { }
            tab.View = null;
        }

        private async System.Threading.Tasks.Task AttachBrowserViewAsync(BrowserTabInfo tab)
        {
            WebView2 view = new WebView2();
            view.Dock = DockStyle.Fill;
            view.DefaultBackgroundColor = BgColor;
            view.Visible = false;
            browserHost.Controls.Add(view);
            tab.View = view;
            await view.EnsureCoreWebView2Async(browserEnvironment);
            CoreWebView2 core = view.CoreWebView2;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = true;
            core.Settings.IsZoomControlEnabled = true;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = true;
            core.NewWindowRequested += OnBrowserNewWindowRequested;
            core.SourceChanged += OnBrowserSourceChanged;
            core.NavigationStarting += OnBrowserNavigationStarting;
            core.NavigationCompleted += OnBrowserNavigationCompleted;
            core.DocumentTitleChanged += (s, args) =>
            {
                try
                {
                    if (tab.CustomTitle || view.CoreWebView2 == null) return;
                    string docTitle = view.CoreWebView2.DocumentTitle;
                    if (!string.IsNullOrEmpty(docTitle) && !docTitle.Equals(tab.Title, StringComparison.Ordinal))
                    {
                        tab.Title = docTitle;
                        if (ReferenceEquals(tab, ActiveBrowserTab)) RenderBrowserTabs();
                    }
                }
                catch { }
            };
        }

        private void RenderBrowserTabs()
        {
            if (browserTabsBar != null) browserTabsBar.Invalidate();
        }

        private void ActivateBrowserTab(int index)
        {
            if (index < 0 || index >= browserTabs.Count || index == browserActiveTab) return;
            BrowserTabInfo oldTab = ActiveBrowserTab;
            if (oldTab != null && oldTab.View != null) oldTab.View.Visible = false;
            browserActiveTab = index;
            BrowserTabInfo tab = browserTabs[index];
            browserWebView = tab.View;
            if (browserWebView != null)
            {
                browserWebView.Visible = true;
                browserWebView.BringToFront();
            }
            browserProbeGeneration++;
            browserPendingNavGeneration = -1;
            HideBrowserNotice();
            RenderBrowserTabs();
            UpdateBrowserChrome(true);
            try { if (browserWebView != null) browserWebView.Focus(); } catch { }
        }

        private async System.Threading.Tasks.Task OpenNewBrowserTabAsync(string startUrl)
        {
            try
            {
                if (browserEnvironment == null || browserHost == null) return;
                if (!browserReady) await EnsureBrowserReadyAsync();
                string target = string.IsNullOrEmpty(startUrl) ? BrowserHomeUrl : startUrl;
                string title = NativeT("Новая вкладка", "New tab", "Neuer Tab", "Nouvel onglet", "新建标签页", "新しいタブ");
                try
                {
                    if (!string.IsNullOrEmpty(startUrl) && !IsBrowserLocalUrl(startUrl)) title = new Uri(startUrl).Host;
                }
                catch { }
                BrowserTabInfo tab = new BrowserTabInfo { Url = target, Title = title };
                browserTabs.Add(tab);
                await AttachBrowserViewAsync(tab);
                BrowserTabInfo previous = ActiveBrowserTab;
                if (previous != null && previous.View != null) previous.View.Visible = false;
                browserActiveTab = browserTabs.Count - 1;
                browserWebView = tab.View;
                browserWebView.Visible = true;
                browserWebView.BringToFront();
                browserProbeGeneration++;
                browserPendingNavGeneration = -1;
                HideBrowserNotice();
                RenderBrowserTabs();
                UpdateBrowserChrome(true);
                browserWebView.CoreWebView2.Navigate(target);
                browserWebView.Focus();
            }
            catch (Exception ex)
            {
                NativeLog("Browser new tab failed: " + ex);
            }
        }

        private void CloseBrowserTab(int index)
        {
            if (index < 0 || index >= browserTabs.Count) return;
            BrowserTabInfo closing = browserTabs[index];
            if (browserTabs.Count == 1)
            {
                if (browserWebView != null)
                {
                    browserProbeGeneration++;
                    browserPendingNavGeneration = -1;
                    HideBrowserNotice();
                    browserWebView = null;
                }
                DisposeBrowserTabView(closing);
                browserTabs.Clear();
                browserActiveTab = -1;
                browserReady = false;
                CloseBrowser();
                return;
            }
            bool wasActive = index == browserActiveTab;
            DisposeBrowserTabView(closing);
            browserTabs.RemoveAt(index);
            if (wasActive)
            {
                browserActiveTab = Math.Min(index, browserTabs.Count - 1);
                BrowserTabInfo next = browserTabs[browserActiveTab];
                browserWebView = next.View;
                if (browserWebView != null)
                {
                    browserWebView.Visible = true;
                    browserWebView.BringToFront();
                }
                browserProbeGeneration++;
                browserPendingNavGeneration = -1;
                HideBrowserNotice();
                RenderBrowserTabs();
                UpdateBrowserChrome(true);
                if (browserWebView != null) browserWebView.Focus();
            }
            else
            {
                if (index < browserActiveTab) browserActiveTab--;
                RenderBrowserTabs();
            }
        }

        private void TogglePinBrowserTab(int index)
        {
            if (index < 0 || index >= browserTabs.Count) return;
            BrowserTabInfo tab = browserTabs[index];
            tab.Pinned = !tab.Pinned;
            if (tab.Pinned)
            {
                browserTabs.RemoveAt(index);
                browserTabs.Insert(0, tab);
                if (browserActiveTab == index) browserActiveTab = 0;
                else if (index > browserActiveTab) browserActiveTab++;
            }
            RenderBrowserTabs();
            NativeLog("Browser tab " + (tab.Pinned ? "pinned" : "unpinned") + ": " + tab.Title);
        }

        private void TogglePinActiveBrowserTab()
        {
            if (browserActiveTab >= 0) TogglePinBrowserTab(browserActiveTab);
        }

        private string PromptBrowserTabName(string current)
        {
            using (Form dialog = new Form())
            {
                dialog.Text = NativeT("Переименовать вкладку", "Rename tab", "Tab umbenennen", "Renommer l'onglet", "重命名标签页", "タブの名前を変更");
                dialog.BackColor = Color.FromArgb(15, 24, 40);
                dialog.ForeColor = TextColor;
                dialog.FormBorderStyle = FormBorderStyle.FixedDialog;
                dialog.MaximizeBox = false;
                dialog.MinimizeBox = false;
                dialog.StartPosition = FormStartPosition.CenterParent;
                dialog.ClientSize = new Size(BrowserPx(360F), BrowserPx(150F));
                dialog.Font = new Font("Segoe UI", 9.5F * browserScale, FontStyle.Regular);
                Label label = new Label();
                label.Text = NativeT("Название вкладки", "Tab name", "Tab-Name", "Nom de l'onglet", "标签页名称", "タブの名前");
                label.AutoSize = true;
                label.Location = new Point(BrowserPx(14F), BrowserPx(14F));
                TextBox input = new TextBox();
                input.Text = current ?? "";
                input.Location = new Point(BrowserPx(14F), BrowserPx(42F));
                input.Width = BrowserPx(330F);
                input.BackColor = Color.FromArgb(9, 15, 26);
                input.ForeColor = TextColor;
                input.BorderStyle = BorderStyle.FixedSingle;
                RoundedButton ok = new RoundedButton();
                ok.CornerRadius = BrowserPx(10F);
                ok.Text = NativeT("Сохранить", "Save", "Speichern", "Enregistrer", "保存", "保存");
                ok.BackColor = Color.FromArgb(26, 78, 108);
                ok.ForeColor = Color.White;
                ok.Location = new Point(BrowserPx(174F), BrowserPx(96F));
                ok.Size = new Size(BrowserPx(82F), BrowserPx(34F));
                ok.DialogResult = DialogResult.OK;
                RoundedButton cancel = new RoundedButton();
                cancel.CornerRadius = BrowserPx(10F);
                cancel.Text = NativeT("Отмена", "Cancel", "Abbrechen", "Annuler", "取消", "キャンセル");
                cancel.BackColor = Color.FromArgb(24, 38, 58);
                cancel.ForeColor = TextColor;
                cancel.Location = new Point(BrowserPx(262F), BrowserPx(96F));
                cancel.Size = new Size(BrowserPx(82F), BrowserPx(34F));
                cancel.DialogResult = DialogResult.Cancel;
                dialog.Controls.Add(label);
                dialog.Controls.Add(input);
                dialog.Controls.Add(ok);
                dialog.Controls.Add(cancel);
                dialog.AcceptButton = ok;
                dialog.CancelButton = cancel;
                dialog.Shown += delegate { input.Focus(); input.SelectAll(); };
                if (dialog.ShowDialog(this) == DialogResult.OK && input.Text.Trim().Length > 0) return input.Text.Trim();
            }
            return "";
        }

        private void RenameBrowserTab(int index)
        {
            if (index < 0 || index >= browserTabs.Count) return;
            BrowserTabInfo tab = browserTabs[index];
            string name = PromptBrowserTabName(tab.Title);
            if (string.IsNullOrEmpty(name)) return;
            tab.Title = name.Length > 120 ? name.Substring(0, 120) : name;
            tab.CustomTitle = true;
            RenderBrowserTabs();
            NativeLog("Browser tab renamed: " + tab.Title);
        }

        /* ------------------------- Расширения Chromium ------------------------- */

        private static string FindManifestFile(string root)
        {
            string direct = Path.Combine(root, "manifest.json");
            if (File.Exists(direct)) return direct;
            foreach (string file in Directory.GetFiles(root, "manifest.json", SearchOption.AllDirectories))
            {
                if (file.IndexOf("__MACOSX", StringComparison.OrdinalIgnoreCase) >= 0) continue;
                return file;
            }
            return null;
        }

        private string ExtractBrowserExtensionArchive(string archivePath)
        {
            string extRoot = Path.Combine(appDir, "data", "BrowserExtensions");
            Directory.CreateDirectory(extRoot);
            string baseName = Path.GetFileNameWithoutExtension(archivePath);
            foreach (char invalid in Path.GetInvalidFileNameChars()) baseName = baseName.Replace(invalid, '_');
            if (string.IsNullOrEmpty(baseName)) baseName = "extension";
            string destination = Path.Combine(extRoot, baseName + "_" + DateTime.Now.ToString("yyyyMMddHHmmss"));
            int suffix = 1;
            while (Directory.Exists(destination)) destination = Path.Combine(extRoot, baseName + "_" + DateTime.Now.ToString("yyyyMMddHHmmss") + "_" + (++suffix));
            Directory.CreateDirectory(destination);
            string source = archivePath;
            string temporaryZip = null;
            try
            {
                if (archivePath.EndsWith(".crx", StringComparison.OrdinalIgnoreCase))
                {
                    byte[] bytes = File.ReadAllBytes(archivePath);
                    int zipStart = -1;
                    for (int i = 0; i + 4 <= bytes.Length; i++)
                    {
                        if (bytes[i] == 0x50 && bytes[i + 1] == 0x4B && bytes[i + 2] == 0x03 && bytes[i + 3] == 0x04)
                        {
                            zipStart = i;
                            break;
                        }
                    }
                    if (zipStart < 0) throw new InvalidOperationException("Файл CRX не содержит ZIP-архив расширения.");
                    temporaryZip = destination + ".tmp.zip";
                    using (FileStream output = File.Create(temporaryZip))
                    {
                        output.Write(bytes, zipStart, bytes.Length - zipStart);
                    }
                    source = temporaryZip;
                }
                ZipFile.ExtractToDirectory(source, destination);
            }
            catch (Exception ex)
            {
                try { if (Directory.Exists(destination)) Directory.Delete(destination, true); } catch { }
                throw new InvalidOperationException("Не удалось распаковать расширение: " + ex.Message, ex);
            }
            finally
            {
                if (temporaryZip != null)
                {
                    try { File.Delete(temporaryZip); } catch { }
                }
            }
            string manifest = FindManifestFile(destination);
            if (manifest == null)
            {
                try { Directory.Delete(destination, true); } catch { }
                throw new InvalidOperationException("В архиве не найден manifest.json расширения.");
            }
            return Path.GetDirectoryName(manifest);
        }

        private async System.Threading.Tasks.Task InstallBrowserExtensionAsync()
        {
            if (browserWebView == null || browserWebView.CoreWebView2 == null)
            {
                MessageBox.Show(this, "Сначала откройте встроенный браузер.", "Расширения", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            string selected;
            using (OpenFileDialog dialog = new OpenFileDialog())
            {
                dialog.Title = "Установить расширение Chromium (ZIP, CRX или manifest.json)";
                dialog.Filter = "Расширения Chromium (*.zip;*.crx;manifest.json)|*.zip;*.crx;manifest.json|Все файлы (*.*)|*.*";
                dialog.InitialDirectory = appDir;
                if (dialog.ShowDialog(this) != DialogResult.OK) return;
                selected = dialog.FileName;
            }
            try
            {
                if (selected.EndsWith(".xpi", StringComparison.OrdinalIgnoreCase))
                {
                    throw new InvalidOperationException("Формат Firefox .xpi не поддерживается движком Chromium/WebView2. Используйте расширения Chrome, Edge или Opera (ZIP/CRX).");
                }
                string folder;
                if (Path.GetFileName(selected).Equals("manifest.json", StringComparison.OrdinalIgnoreCase))
                {
                    folder = Path.GetDirectoryName(selected);
                }
                else
                {
                    folder = ExtractBrowserExtensionArchive(selected);
                }
                string manifestPath = FindManifestFile(folder);
                if (manifestPath == null) throw new InvalidOperationException("В папке расширения нет manifest.json.");
                string manifestText = File.ReadAllText(manifestPath);
                if (manifestText.IndexOf("manifest_version", StringComparison.OrdinalIgnoreCase) < 0) throw new InvalidOperationException("Файл manifest.json не похож на манифест расширения Chromium.");
                NativeLog("Installing browser extension from " + folder);
                CoreWebView2BrowserExtension extension = await browserWebView.CoreWebView2.Profile.AddBrowserExtensionAsync(folder);
                SaveInstalledExtensionMarker(folder, extension.Id);
                NativeLog("Browser extension installed: " + extension.Name + " (" + extension.Id + ")");
                MessageBox.Show(this, "Расширение установлено: " + extension.Name + "\r\nПерезагрузите страницу или откройте новую вкладку, чтобы оно заработало.", "Расширения", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            catch (Exception ex)
            {
                NativeLog("Browser extension install failed: " + ex);
                MessageBox.Show(this, "Не удалось установить расширение.\r\n\r\n" + ex.Message, "Расширения", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private static byte[] HttpGetBytes(string url, int timeoutMs)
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
                using (MemoryStream memory = new MemoryStream())
                {
                    byte[] buffer = new byte[65536];
                    int read;
                    while ((read = stream.Read(buffer, 0, buffer.Length)) > 0) memory.Write(buffer, 0, read);
                    return memory.ToArray();
                }
            }
            catch
            {
                return null;
            }
        }

        private static string ExtractExtensionIdFromStoreUrl(string url)
        {
            Match match = Regex.Match(url ?? "", "/([a-p]{32})(?:[/?#]|$)");
            return match.Success ? match.Groups[1].Value : "";
        }

        private async System.Threading.Tasks.Task InstallExtensionFromStoreAsync(string pageUrl)
        {
            try
            {
                string id = ExtractExtensionIdFromStoreUrl(pageUrl);
                if (string.IsNullOrEmpty(id)) throw new InvalidOperationException("Откройте страницу расширения в Chrome Web Store (адрес должен содержать ID расширения).");
                if (browserWebView == null || browserWebView.CoreWebView2 == null) throw new InvalidOperationException("Встроенный браузер не готов.");
                string downloadAddress = baseUrl + "api/extensions/download?id=" + Uri.EscapeDataString(id);
                byte[] bytes = await System.Threading.Tasks.Task.Run(() => HttpGetBytes(downloadAddress, 70000));
                if (bytes == null || bytes.Length < 16) throw new InvalidOperationException("Не удалось скачать CRX из Chrome Web Store.");
                string downloads = Path.Combine(appDir, "data", "ExtensionDownloads");
                Directory.CreateDirectory(downloads);
                string crxPath = Path.Combine(downloads, id + ".crx");
                File.WriteAllBytes(crxPath, bytes);
                string folder = ExtractBrowserExtensionArchive(crxPath);
                string manifestPath = FindManifestFile(folder);
                if (manifestPath == null) throw new InvalidOperationException("В скачанном расширении нет manifest.json.");
                NativeLog("Installing extension from Chrome Web Store: " + id + " -> " + folder);
                CoreWebView2BrowserExtension extension = await browserWebView.CoreWebView2.Profile.AddBrowserExtensionAsync(folder);
                SaveInstalledExtensionMarker(folder, extension.Id);
                try { File.Delete(crxPath); } catch { }
                NativeLog("Browser extension installed from store: " + extension.Name + " (" + extension.Id + ")");
                MessageBox.Show(this, "Расширение установлено: " + extension.Name + "\r\nПерезагрузите вкладку, чтобы оно начало работать.", "Chrome Web Store", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            catch (Exception ex)
            {
                NativeLog("Chrome Web Store extension install failed: " + ex);
                MessageBox.Show(this, "Не удалось установить расширение из Chrome Web Store.\r\n\r\n" + ex.Message, "Chrome Web Store", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }
        }

        private void OpenBrowserExtensionStore()
        {
            if (browserEnvironment == null)
            {
                MessageBox.Show(this, "Сначала откройте встроенный браузер.", "Расширения", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            BrowserStoreForm form = new BrowserStoreForm(this, browserEnvironment);
            form.Show(this);
        }

        private void OpenInstalledExtensions()
        {
            ToggleInstalledExtensionsPanel();
        }

        private void ToggleInstalledExtensionsPanel()
        {
            if (extensionsPanelOpen) HideInstalledExtensionsPanel();
            else ShowInstalledExtensionsPanel();
        }

        private int ExtensionsPanelWidth()
        {
            return BrowserPx(382F);
        }

        private int ExtensionsPanelTargetX()
        {
            int width = browserPanel != null ? browserPanel.ClientSize.Width : ClientSize.Width;
            return Math.Max(BrowserPx(8F), width - ExtensionsPanelWidth() - BrowserPx(14F));
        }

        private void EnsureInstalledExtensionsPanel()
        {
            if (browserExtensionsPanel != null || browserPanel == null) return;
            Color panelBack = BrowserControlColor;
            browserExtensionsPanel = new RoundedPanel();
            browserExtensionsPanel.CornerRadius = BrowserPx(16F);
            browserExtensionsPanel.BorderThickness = 1;
            browserExtensionsPanel.BorderColor = BrowserAccentColor;
            browserExtensionsPanel.BackColor = panelBack;
            browserExtensionsPanel.Visible = false;

            TableLayoutPanel root = new TableLayoutPanel();
            root.Dock = DockStyle.Fill;
            root.Margin = new Padding(0);
            root.Padding = new Padding(BrowserPx(12F));
            root.BackColor = panelBack;
            root.ColumnCount = 1;
            root.RowCount = 3;
            root.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, BrowserPx(34F)));
            root.RowStyles.Add(new RowStyle(SizeType.Absolute, BrowserPx(26F)));
            root.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));

            TableLayoutPanel header = new TableLayoutPanel();
            header.Dock = DockStyle.Fill;
            header.Margin = new Padding(0);
            header.BackColor = panelBack;
            header.ColumnCount = 3;
            header.RowCount = 1;
            header.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
            header.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(34F)));
            header.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(34F)));
            Label title = new Label();
            title.Dock = DockStyle.Fill;
            title.TextAlign = ContentAlignment.MiddleLeft;
            title.Text = NativeT("Установленные расширения", "Installed extensions", "Installierte Erweiterungen", "Extensions installées", "已安装的扩展", "インストール済み拡張機能");
            title.ForeColor = BrowserTextColor;
            title.Font = new Font("Segoe UI", 10.5F * browserScale, FontStyle.Bold);
            RoundedButton refresh = CreateCompactPanelButton("⟳", NativeT("Обновить список", "Refresh", "Aktualisieren", "Actualiser", "刷新", "更新"));
            refresh.Click += async (sender, args) => { await RefreshInstalledExtensionsPanelAsync(); };
            RoundedButton close = CreateCompactPanelButton("✕", NativeT("Закрыть", "Close", "Schließen", "Fermer", "关闭", "閉じる"));
            close.Click += delegate { HideInstalledExtensionsPanel(); };
            header.Controls.Add(title, 0, 0);
            header.Controls.Add(refresh, 1, 0);
            header.Controls.Add(close, 2, 0);

            extensionsPanelHint = new Label();
            extensionsPanelHint.Dock = DockStyle.Fill;
            extensionsPanelHint.TextAlign = ContentAlignment.MiddleLeft;
            extensionsPanelHint.AutoEllipsis = true;
            extensionsPanelHint.ForeColor = BrowserMutedColor;
            extensionsPanelHint.BackColor = panelBack;
            extensionsPanelHint.Font = new Font("Segoe UI", 8.8F * browserScale, FontStyle.Regular);

            extensionsItemsPanel = new FlowLayoutPanel();
            extensionsItemsPanel.Dock = DockStyle.Fill;
            extensionsItemsPanel.Margin = new Padding(0);
            extensionsItemsPanel.Padding = new Padding(0, BrowserPx(2F), 0, 0);
            extensionsItemsPanel.BackColor = panelBack;
            extensionsItemsPanel.FlowDirection = FlowDirection.TopDown;
            extensionsItemsPanel.WrapContents = false;
            extensionsItemsPanel.AutoScroll = true;

            root.Controls.Add(header, 0, 0);
            root.Controls.Add(extensionsPanelHint, 0, 1);
            root.Controls.Add(extensionsItemsPanel, 0, 2);
            browserExtensionsPanel.Controls.Add(root);
            browserPanel.Controls.Add(browserExtensionsPanel);
            browserExtensionsPanel.BringToFront();
        }

        private RoundedButton CreateCompactPanelButton(string text, string tip)
        {
            RoundedButton button = new RoundedButton();
            button.CornerRadius = BrowserPx(9F);
            button.BorderThickness = 1;
            button.BorderColor = BrowserControlBorder;
            button.BackColor = BrowserControlColor;
            button.ForeColor = BrowserTextColor;
            button.Font = new Font("Segoe UI Symbol", 9F * browserScale, FontStyle.Regular);
            button.Dock = DockStyle.Fill;
            button.Margin = new Padding(BrowserPx(2F));
            button.Text = text;
            button.Cursor = Cursors.Hand;
            button.TabStop = false;
            if (browserToolTip != null) browserToolTip.SetToolTip(button, tip);
            return button;
        }

        private void PositionInstalledExtensionsPanel(int x)
        {
            if (browserExtensionsPanel == null || browserPanel == null) return;
            int top = BrowserPx(54F + 40F + 8F);
            int height = Math.Min(BrowserPx(490F), Math.Max(BrowserPx(220F), browserPanel.ClientSize.Height - top - BrowserPx(14F)));
            browserExtensionsPanel.Bounds = new Rectangle(x, top, ExtensionsPanelWidth(), height);
        }

        private void ShowInstalledExtensionsPanel()
        {
            if (browserWebView == null || browserWebView.CoreWebView2 == null) return;
            if (browserMinimized) SetBrowserMinimized(false);
            EnsureInstalledExtensionsPanel();
            if (browserExtensionsPanel == null) return;
            extensionsPanelOpen = true;
            int targetX = ExtensionsPanelTargetX();
            int startX = browserPanel.ClientSize.Width;
            PositionInstalledExtensionsPanel(startX);
            browserExtensionsPanel.Visible = true;
            browserExtensionsPanel.BringToFront();
            extensionsAnimFrom = startX;
            extensionsAnimTo = targetX;
            extensionsAnimStart = DateTime.UtcNow;
            if (extensionsAnimTimer == null)
            {
                extensionsAnimTimer = new System.Windows.Forms.Timer();
                extensionsAnimTimer.Interval = 15;
                extensionsAnimTimer.Tick += delegate
                {
                    double progress = (DateTime.UtcNow - extensionsAnimStart).TotalMilliseconds / 190.0;
                    if (progress > 1) progress = 1;
                    double eased = 1.0 - Math.Pow(1.0 - progress, 3.0);
                    int x = extensionsAnimFrom + (int)Math.Round((extensionsAnimTo - extensionsAnimFrom) * eased);
                    PositionInstalledExtensionsPanel(x);
                    if (progress >= 1)
                    {
                        extensionsAnimTimer.Stop();
                        if (!extensionsPanelOpen)
                        {
                            browserExtensionsPanel.Visible = false;
                        }
                    }
                };
            }
            extensionsAnimTimer.Stop();
            extensionsAnimTimer.Start();
            RefreshInstalledExtensionsPanelAsync();
        }

        private void HideInstalledExtensionsPanel()
        {
            if (!extensionsPanelOpen || browserExtensionsPanel == null) return;
            extensionsPanelOpen = false;
            extensionsAnimFrom = browserExtensionsPanel.Left;
            extensionsAnimTo = browserPanel != null ? browserPanel.ClientSize.Width + 4 : ClientSize.Width + 4;
            extensionsAnimStart = DateTime.UtcNow;
            if (extensionsAnimTimer == null)
            {
                browserExtensionsPanel.Visible = false;
                return;
            }
            extensionsAnimTimer.Stop();
            extensionsAnimTimer.Start();
        }

        private async System.Threading.Tasks.Task RefreshInstalledExtensionsPanelAsync()
        {
            if (extensionsItemsPanel == null || extensionsPanelHint == null || browserWebView == null || browserWebView.CoreWebView2 == null) return;
            try
            {
                extensionsPanelHint.Text = NativeT("Загрузка списка…", "Loading…", "Wird geladen…", "Chargement…", "正在加载…", "読み込み中…");
                IReadOnlyList<CoreWebView2BrowserExtension> loaded = await browserWebView.CoreWebView2.Profile.GetBrowserExtensionsAsync();
                extensionsItemsPanel.SuspendLayout();
                while (extensionsItemsPanel.Controls.Count > 0)
                {
                    Control old = extensionsItemsPanel.Controls[0];
                    extensionsItemsPanel.Controls.RemoveAt(0);
                    old.Dispose();
                }
                int rowWidth = ExtensionsPanelWidth() - BrowserPx(38F);
                foreach (CoreWebView2BrowserExtension ext in loaded)
                {
                    CoreWebView2BrowserExtension captured = ext;
                    RoundedPanel row = new RoundedPanel();
                    row.CornerRadius = BrowserPx(12F);
                    row.BorderThickness = 1;
                    row.BorderColor = BrowserControlBorder;
                    row.BackColor = BrowserLightTheme ? ThemeLightColor(0.45, 99.2) : BlendColor(BrowserAccentColor, BrowserControlColor, 0.08f);
                    row.Width = rowWidth;
                    row.Height = BrowserPx(74F);
                    row.Margin = new Padding(0, 0, 0, BrowserPx(8F));
                    row.Padding = new Padding(BrowserPx(10F), BrowserPx(6F), BrowserPx(6F), BrowserPx(6F));

                    TableLayoutPanel rowLayout = new TableLayoutPanel();
                    rowLayout.Dock = DockStyle.Fill;
                    rowLayout.Margin = new Padding(0);
                    rowLayout.Padding = new Padding(0);
                    rowLayout.BackColor = row.BackColor;
                    rowLayout.ColumnCount = 2;
                    rowLayout.RowCount = 1;
                    rowLayout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
                    rowLayout.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, BrowserPx(96F)));

                    Label nameLabel = new Label();
                    nameLabel.Dock = DockStyle.Fill;
                    nameLabel.TextAlign = ContentAlignment.MiddleLeft;
                    nameLabel.AutoEllipsis = true;
                    nameLabel.Text = string.IsNullOrEmpty(ext.Name) ? ext.Id : ext.Name;
                    nameLabel.ForeColor = BrowserTextColor;
                    nameLabel.BackColor = row.BackColor;
                    nameLabel.Font = new Font("Segoe UI", 9.2F * browserScale, FontStyle.Bold);
                    if (browserToolTip != null) browserToolTip.SetToolTip(nameLabel, (ext.IsEnabled
                        ? NativeT("Включено", "Enabled", "Aktiviert", "Activée", "已启用", "有効")
                        : NativeT("Отключено", "Disabled", "Deaktiviert", "Désactivée", "已禁用", "無効")) + "\n" + ext.Id);
                    rowLayout.Controls.Add(nameLabel, 0, 0);

                    FlowLayoutPanel rowActions = new FlowLayoutPanel();
                    rowActions.Dock = DockStyle.Fill;
                    rowActions.Margin = new Padding(0);
                    rowActions.Padding = new Padding(0, BrowserPx(4F), 0, 0);
                    rowActions.BackColor = row.BackColor;
                    rowActions.FlowDirection = FlowDirection.TopDown;
                    rowActions.WrapContents = false;
                    RoundedButton toggle = new RoundedButton();
                    toggle.CornerRadius = BrowserPx(8F);
                    toggle.BorderThickness = 1;
                    toggle.BorderColor = BrowserControlBorder;
                    toggle.BackColor = BrowserLightTheme ? ThemeLightColor(0.6, 92.5) : BlendColor(BrowserAccentColor, BrowserControlColor, 0.12f);
                    toggle.ForeColor = BrowserTextColor;
                    toggle.Font = new Font("Segoe UI", 8.2F * browserScale, FontStyle.Regular);
                    toggle.Size = new Size(BrowserPx(88F), BrowserPx(27F));
                    toggle.Margin = new Padding(0, 0, 0, BrowserPx(3F));
                    toggle.Text = ext.IsEnabled
                        ? NativeT("Отключить", "Disable", "Deaktivieren", "Désactiver", "禁用", "無効化")
                        : NativeT("Включить", "Enable", "Aktivieren", "Activer", "启用", "有効化");
                    toggle.Cursor = Cursors.Hand;
                    toggle.Click += async (sender, args) =>
                    {
                        try { await captured.EnableAsync(!captured.IsEnabled); }
                        catch (Exception ex) { NativeLog("Toggle extension failed: " + ex.Message); }
                        await RefreshInstalledExtensionsPanelAsync();
                    };
                    RoundedButton remove = new RoundedButton();
                    remove.CornerRadius = BrowserPx(8F);
                    remove.BorderThickness = 1;
                    remove.BorderColor = Color.FromArgb(80, 46, 58);
                    remove.BackColor = Color.FromArgb(42, 28, 38);
                    remove.ForeColor = Color.FromArgb(255, 170, 180);
                    remove.Font = new Font("Segoe UI", 8.2F * browserScale, FontStyle.Regular);
                    remove.Size = new Size(BrowserPx(88F), BrowserPx(27F));
                    remove.Margin = new Padding(0);
                    remove.Text = NativeT("Удалить", "Remove", "Entfernen", "Supprimer", "删除", "削除");
                    remove.Cursor = Cursors.Hand;
                    remove.Click += async (sender, args) =>
                    {
                        if (MessageBox.Show(this, NativeT("Удалить расширение «", "Remove extension \"", "Erweiterung entfernen \"", "Supprimer l'extension « ", "删除扩展“", "拡張機能を削除「") + (string.IsNullOrEmpty(captured.Name) ? captured.Id : captured.Name) + NativeT("»?", "\"?", "\"?", " » ?", "”？", "」？"), NativeT("Расширения", "Extensions", "Erweiterungen", "Extensions", "扩展", "拡張機能"), MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
                        try { await captured.RemoveAsync(); }
                        catch (Exception ex) { NativeLog("Remove extension failed: " + ex.Message); }
                        await RefreshInstalledExtensionsPanelAsync();
                    };
                    rowActions.Controls.Add(toggle);
                    rowActions.Controls.Add(remove);
                    rowLayout.Controls.Add(rowActions, 1, 0);
                    row.Controls.Add(rowLayout);
                    extensionsItemsPanel.Controls.Add(row);
                }
                extensionsItemsPanel.ResumeLayout();
                extensionsPanelHint.Text = loaded.Count == 0
                    ? NativeT("Установленных расширений пока нет", "No installed extensions yet", "Noch keine Erweiterungen installiert", "Aucune extension installée", "尚未安装扩展", "インストール済みの拡張機能はありません")
                    : string.Format(NativeT("Установлено: {0}", "Installed: {0}", "Installiert: {0}", "Installées : {0}", "已安装：{0}", "インストール済み：{0}"), loaded.Count);
            }
            catch (Exception ex)
            {
                NativeLog("Refresh installed extensions panel failed: " + ex.Message);
                extensionsPanelHint.Text = NativeT("Не удалось получить список расширений", "Failed to load extensions", "Erweiterungen konnten nicht geladen werden", "Impossible de charger les extensions", "无法加载扩展列表", "拡張機能一覧を取得できません");
            }
        }

        private int BrowserTargetTop()
        {
            int clientHeight = ClientSize.Height;
            int top = Math.Max(64, (int)(clientHeight * 0.14));
            int maxTop = clientHeight - 300;
            if (maxTop < 0) maxTop = 0;
            if (top > maxTop) top = maxTop;
            if (top < 0) top = 0;
            return top;
        }

        private int BrowserCollapsedHeight()
        {
            int height = BrowserPx(54F) + 4;
            if (height < 1) height = 1;
            return height;
        }

        private int BrowserOpenTop()
        {
            if (!browserMinimized) return BrowserTargetTop();
            int top = ClientSize.Height - BrowserCollapsedHeight();
            if (top < 0) top = 0;
            return top;
        }

        private void ToggleBrowserMinimized()
        {
            if (!browserOpen) return;
            SetBrowserMinimized(!browserMinimized);
        }

        private void SetBrowserMinimized(bool minimized)
        {
            if (browserMinimized == minimized) return;
            browserMinimized = minimized;
            ApplyBrowserMinimizedLayout();
            ApplyBrowserMinimizeText();
            if (browserOpen) StartBrowserAnimation(true);
            NativeLog(minimized ? "Embedded browser minimized" : "Embedded browser restored");
        }

        private void ApplyBrowserMinimizeText()
        {
            if (browserMinimize == null) return;
            string tip = browserMinimized
                ? NativeT("Развернуть браузер", "Restore browser", "Browser wiederherstellen", "Restaurer le navigateur", "还原浏览器", "ブラウザを元に戻す")
                : NativeT("Свернуть браузер", "Minimize browser", "Browser minimieren", "Réduire le navigateur", "最小化浏览器", "ブラウザを最小化");
            browserMinimize.AccessibleName = tip;
            browserMinimize.Text = browserMinimized ? "□" : "—";
            if (browserToolTip != null) browserToolTip.SetToolTip(browserMinimize, tip);
        }

        private void ApplyBrowserMinimizedLayout()
        {
            if (browserRoot == null) return;
            if (browserRoot.RowStyles.Count > 1)
            {
                browserRoot.RowStyles[1].Height = browserMinimized ? 0F : BrowserPx(40F);
            }
            if (browserRoot.RowStyles.Count > 2)
            {
                if (browserMinimized)
                {
                    if (browserNotice != null && browserNotice.Visible)
                    {
                        browserNotice.Visible = false;
                        browserNoticeHiddenByMinimize = true;
                    }
                    browserRoot.RowStyles[2].Height = 0F;
                }
                else if (browserNoticeHiddenByMinimize)
                {
                    browserNoticeHiddenByMinimize = false;
                    if (browserNotice != null)
                    {
                        browserNotice.Visible = true;
                        browserRoot.RowStyles[2].Height = BrowserPx(48F);
                    }
                }
            }
            if (browserRoot.RowStyles.Count > 3)
            {
                if (browserMinimized)
                {
                    browserRoot.RowStyles[3].SizeType = SizeType.Absolute;
                    browserRoot.RowStyles[3].Height = 0F;
                }
                else
                {
                    browserRoot.RowStyles[3].SizeType = SizeType.Percent;
                    browserRoot.RowStyles[3].Height = 100F;
                }
            }
            if (browserHost != null) browserHost.Visible = !browserMinimized;
            if (browserTabStripPanel != null) browserTabStripPanel.Visible = !browserMinimized;
            browserRoot.PerformLayout();
        }

        private void PositionBrowserPanel(int top)
        {
            if (browserPanel == null) return;
            if (top < 0) top = 0;
            if (top > ClientSize.Height) top = ClientSize.Height;
            int height = ClientSize.Height - top;
            if (height < 1) height = 1;
            int width = ClientSize.Width;
            if (width < 1) width = 1;
            browserPanel.Bounds = new Rectangle(0, top, width, height);
        }

        private void StartBrowserAnimation(bool opening)
        {
            if (browserPanel == null) return;
            if (browserAnimTimer == null)
            {
                browserAnimTimer = new System.Windows.Forms.Timer();
                browserAnimTimer.Interval = 15;
                browserAnimTimer.Tick += OnBrowserAnimationTick;
            }
            int from = ClientSize.Height;
            if (browserPanel.Visible && browserPanel.Top < from) from = browserPanel.Top;
            if (from < 0) from = 0;
            browserAnimFrom = from;
            browserAnimStart = DateTime.UtcNow;
            browserAnimDurationMs = 280;
            if (opening)
            {
                if (!browserPanel.Visible)
                {
                    browserPanel.Visible = true;
                    PositionBrowserPanel(ClientSize.Height);
                }
                browserPanel.BringToFront();
            }
            browserAnimTimer.Stop();
            browserAnimTimer.Start();
        }

        private void OnBrowserAnimationTick(object sender, EventArgs e)
        {
            if (browserPanel == null)
            {
                browserAnimTimer.Stop();
                return;
            }
            double progress = (DateTime.UtcNow - browserAnimStart).TotalMilliseconds / browserAnimDurationMs;
            if (progress < 0) progress = 0;
            if (progress > 1) progress = 1;
            double eased = 1.0 - Math.Pow(1.0 - progress, 3.0);
            int target = browserOpen ? BrowserOpenTop() : ClientSize.Height;
            int top = browserAnimFrom + (int)Math.Round((target - browserAnimFrom) * eased);
            PositionBrowserPanel(top);
            if (progress >= 1)
            {
                browserAnimTimer.Stop();
                if (browserOpen)
                {
                    PositionBrowserPanel(BrowserOpenTop());
                    browserPanel.BringToFront();
                }
                else
                {
                    browserPanel.Visible = false;
                    if (webView != null)
                    {
                        try { webView.Focus(); } catch { }
                    }
                }
            }
        }

        private void ToggleBrowser()
        {
            if (browserOpen) CloseBrowser();
            else OpenBrowser();
        }

        private async void OpenBrowser()
        {
            if (browserOpen) return;
            browserOpen = true;
            try
            {
                if (browserPanel == null) BuildBrowserUi();
            }
            catch (Exception ex)
            {
                browserOpen = false;
                NativeLog("Browser UI build failed: " + ex.ToString());
                return;
            }
            StartBrowserAnimation(true);
            SendClientMessage("aiw-browser:open");
            NativeLog("Embedded browser opening");
            try
            {
                await EnsureBrowserReadyAsync();
                if (browserOpen) FocusBrowserAddress();
            }
            catch (Exception ex)
            {
                NativeLog("Embedded browser init failed: " + ex.ToString());
                if (browserLoadingLabel != null)
                {
                    browserLoadingLabel.Text = "Не удалось запустить встроенный браузер.\r\n" + ex.Message;
                    browserLoadingLabel.Visible = true;
                    browserLoadingLabel.BringToFront();
                }
            }
        }

        private void CloseBrowser()
        {
            if (!browserOpen) return;
            browserOpen = false;
            if (browserMinimized)
            {
                browserMinimized = false;
                ApplyBrowserMinimizedLayout();
                ApplyBrowserMinimizeText();
            }
            StartBrowserAnimation(false);
            SendClientMessage("aiw-browser:close");
            NativeLog("Embedded browser closing");
        }

        private void FocusBrowserAddress()
        {
            try
            {
                if (browserAddress != null)
                {
                    browserAddress.Focus();
                    browserAddress.SelectAll();
                }
            }
            catch { }
        }

        private string BrowserHomeUrl
        {
            get
            {
                if (string.IsNullOrEmpty(baseUrl)) return "about:blank";
                try
                {
                    string accentPrimary, accentSecondary, accentStrong, accentInk;
                    GetAccentPalette(out accentPrimary, out accentSecondary, out accentStrong, out accentInk);
                    return new Uri(new Uri(baseUrl), "browser-start.html").AbsoluteUri + "?lang=" + Uri.EscapeDataString(currentLanguage)
                        + "&theme=" + Uri.EscapeDataString(currentTheme)
                        + "&palette=" + Uri.EscapeDataString(currentAccent)
                        + "&accent=" + Uri.EscapeDataString(accentPrimary.TrimStart('#'))
                        + "&accent2=" + Uri.EscapeDataString(accentSecondary.TrimStart('#'))
                        + "&accentStrong=" + Uri.EscapeDataString(accentStrong.TrimStart('#'))
                        + "&accentInk=" + Uri.EscapeDataString(accentInk.TrimStart('#'));
                }
                catch
                {
                    return baseUrl;
                }
            }
        }

        private async System.Threading.Tasks.Task EnsureBrowserEnvironmentAsync()
        {
            if (browserEnvironment != null) return;
            string configAddress = baseUrl + "api/browser/config";
            string configJson = await System.Threading.Tasks.Task.Run(() => HttpGetText(configAddress, 3500));
            Match proxyMatch = Regex.Match(configJson ?? "", "\"proxyUrl\"\\s*:\\s*\"([^\"]+)\"");
            if (proxyMatch.Success) browserProxyUrl = proxyMatch.Groups[1].Value;
            string browserDataDir = Path.Combine(appDir, "data", "WebView2Browser");
            Directory.CreateDirectory(browserDataDir);
            string browserArgs = string.IsNullOrEmpty(browserProxyUrl) ? "" : "--proxy-server=" + browserProxyUrl;
            CoreWebView2EnvironmentOptions browserOptions = new CoreWebView2EnvironmentOptions(browserArgs);
            browserOptions.AreBrowserExtensionsEnabled = true;
            browserEnvironment = await CoreWebView2Environment.CreateAsync(null, browserDataDir, browserOptions);
            NativeLog("Browser WebView2 environment created; proxy=" + (string.IsNullOrEmpty(browserProxyUrl) ? "direct" : browserProxyUrl) + "; extensions=enabled");
        }

        private static void SaveInstalledExtensionMarker(string folder, string extensionId)
        {
            try
            {
                if (!string.IsNullOrEmpty(folder) && !string.IsNullOrEmpty(extensionId))
                {
                    File.WriteAllText(Path.Combine(folder, ".aiw-installed-id"), extensionId, new UTF8Encoding(false));
                }
            }
            catch { }
        }

        private async System.Threading.Tasks.Task SyncStoredBrowserExtensionsAsync()
        {
            try
            {
                string root = Path.Combine(appDir, "data", "BrowserExtensions");
                if (!Directory.Exists(root)) return;
                List<string> folders = new List<string>();
                foreach (string folder in Directory.GetDirectories(root))
                {
                    if (FindManifestFile(folder) != null) folders.Add(folder);
                }
                if (folders.Count == 0) return;
                await EnsureBrowserEnvironmentAsync();
                if (browserEnvironment == null) return;
                WebView2 temp = new WebView2();
                temp.Size = new Size(2, 2);
                temp.Visible = false;
                Controls.Add(temp);
                temp.SendToBack();
                try
                {
                    await temp.EnsureCoreWebView2Async(browserEnvironment);
                    IReadOnlyList<CoreWebView2BrowserExtension> installed = await temp.CoreWebView2.Profile.GetBrowserExtensionsAsync();
                    HashSet<string> ids = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                    foreach (CoreWebView2BrowserExtension item in installed) ids.Add(item.Id);
                    foreach (string folder in folders)
                    {
                        string markerPath = Path.Combine(folder, ".aiw-installed-id");
                        string markerId = File.Exists(markerPath) ? File.ReadAllText(markerPath).Trim() : "";
                        if (!string.IsNullOrEmpty(markerId) && ids.Contains(markerId)) continue;
                        try
                        {
                            CoreWebView2BrowserExtension ext = await temp.CoreWebView2.Profile.AddBrowserExtensionAsync(folder);
                            SaveInstalledExtensionMarker(folder, ext.Id);
                            ids.Add(ext.Id);
                            NativeLog("Stored browser extension synced: " + ext.Name + " (" + ext.Id + ")");
                        }
                        catch (Exception ex)
                        {
                            NativeLog("Stored browser extension sync failed for " + folder + ": " + ex.Message);
                        }
                    }
                }
                finally
                {
                    try { Controls.Remove(temp); temp.Dispose(); } catch { }
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser extensions sync failed: " + ex.Message);
            }
        }

        private async System.Threading.Tasks.Task EnsureBrowserReadyAsync()
        {
            if (browserReady && browserTabs.Count > 0 && browserWebView != null) return;
            if (browserInitializing)
            {
                for (int i = 0; i < 600 && browserInitializing; i++)
                {
                    await System.Threading.Tasks.Task.Delay(50);
                }
                if (browserReady && browserWebView != null) return;
                throw new InvalidOperationException("Запуск браузера ещё не завершён. Откройте панель ещё раз.");
            }
            if (coreEnvironment == null) throw new InvalidOperationException("Среда WebView2 ещё не готова.");
            if (browserHost == null) throw new InvalidOperationException("Панель браузера не создана.");
            browserInitializing = true;
            try
            {
                if (browserLoadingLabel != null)
                {
                    browserLoadingLabel.Text = NativeT("Запуск встроенного браузера…", "Starting built-in browser…", "Integrierter Browser wird gestartet…", "Démarrage du navigateur intégré…", "正在启动内置浏览器…", "内蔵ブラウザを起動中…");
                    browserLoadingLabel.Visible = true;
                    browserLoadingLabel.BringToFront();
                }
                await EnsureBrowserEnvironmentAsync();
                BrowserTabInfo initial = null;
                bool created = false;
                if (browserTabs.Count == 0)
                {
                    initial = new BrowserTabInfo { Url = BrowserHomeUrl, Title = NativeT("Браузер", "Browser", "Browser", "Navigateur", "浏览器", "ブラウザ") };
                    browserTabs.Add(initial);
                    browserActiveTab = 0;
                    created = true;
                }
                else
                {
                    for (int i = 0; i < browserTabs.Count; i++)
                    {
                        if (browserTabs[i].View == null)
                        {
                            await AttachBrowserViewAsync(browserTabs[i]);
                            created = true;
                        }
                    }
                    if (browserActiveTab < 0 || browserActiveTab >= browserTabs.Count) browserActiveTab = 0;
                    initial = browserTabs[browserActiveTab];
                }
                if (initial.View == null)
                {
                    await AttachBrowserViewAsync(initial);
                    created = true;
                }
                if (browserLoadingLabel != null) browserLoadingLabel.Visible = false;
                browserReady = true;
                for (int i = 0; i < browserTabs.Count; i++)
                {
                    WebView2 tabView = browserTabs[i].View;
                    if (tabView != null)
                    {
                        tabView.Visible = i == browserActiveTab;
                        if (i == browserActiveTab) tabView.BringToFront();
                    }
                }
                browserWebView = browserTabs[browserActiveTab].View;
                RenderBrowserTabs();
                UpdateBrowserChrome(true);
                if (browserWebView != null && browserWebView.CoreWebView2 != null)
                {
                    string source = browserWebView.CoreWebView2.Source;
                    bool hasPage = !string.IsNullOrEmpty(source) && !source.Equals("about:blank", StringComparison.OrdinalIgnoreCase);
                    if (!hasPage || created)
                    {
                        browserWebView.CoreWebView2.Navigate(initial.Url ?? BrowserHomeUrl);
                    }
                }
                NativeLog("Embedded browser initialized; tabs=" + browserTabs.Count);
            }
            catch
            {
                browserReady = false;
                for (int i = 0; i < browserTabs.Count; i++)
                {
                    DisposeBrowserTabView(browserTabs[i]);
                }
                browserTabs.Clear();
                browserActiveTab = -1;
                browserWebView = null;
                if (browserLoadingLabel != null)
                {
                    browserLoadingLabel.Visible = true;
                    browserLoadingLabel.BringToFront();
                }
                throw;
            }
            finally
            {
                browserInitializing = false;
            }
        }

        private void OnBrowserNewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            e.Handled = true;
            try
            {
                if (string.IsNullOrEmpty(e.Uri)) return;
                Uri uri = new Uri(e.Uri);
                if ((uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps) && browserEnvironment != null)
                {
                    OpenNewBrowserTabAsync(uri.AbsoluteUri);
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser new window failed: " + ex.Message);
            }
        }

        private void OnBrowserSourceChanged(object sender, CoreWebView2SourceChangedEventArgs e)
        {
            try
            {
                BrowserTabInfo tab = FindBrowserTabByCore(sender);
                if (tab != null && tab.View != null && tab.View.CoreWebView2 != null)
                {
                    string source = tab.View.CoreWebView2.Source;
                    if (!string.IsNullOrEmpty(source) && !tab.Url.Equals(source, StringComparison.Ordinal))
                    {
                        tab.Url = source;
                    }
                    if (ReferenceEquals(tab, ActiveBrowserTab)) UpdateBrowserChrome(false);
                    RenderBrowserTabs();
                }
            }
            catch { }
        }

        private void OnBrowserNavigationStarting(object sender, CoreWebView2NavigationStartingEventArgs e)
        {
            try
            {
                BrowserTabInfo tab = FindBrowserTabByCore(sender);
                if (tab == null) return;
                if (!string.IsNullOrEmpty(e.Uri)) tab.Url = e.Uri;
                if (!ReferenceEquals(tab, ActiveBrowserTab)) return;
                if (IsBrowserExternalHttp(e.Uri))
                {
                    browserProbeGeneration++;
                    int generation = browserProbeGeneration;
                    browserPendingNavGeneration = generation;
                    HideBrowserNotice();
                    StartSlowBrowserNavigationWatch(generation, e.Uri);
                }
            }
            catch { }
        }

        private async void OnBrowserNavigationCompleted(object sender, CoreWebView2NavigationCompletedEventArgs e)
        {
            try
            {
                BrowserTabInfo tab = FindBrowserTabByCore(sender);
                if (tab == null || tab.View == null || tab.View.CoreWebView2 == null) return;
                if (!e.IsSuccess && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled)
                {
                    NativeLog("Browser navigation failed (" + tab.Title + "): " + e.WebErrorStatus);
                }
                if (ReferenceEquals(tab, ActiveBrowserTab)) UpdateBrowserChrome(true);
                if (!ReferenceEquals(tab, ActiveBrowserTab)) return;
                string source = tab.View.CoreWebView2.Source;
                int generation = browserProbeGeneration;
                if (generation == browserPendingNavGeneration) browserPendingNavGeneration = -1;
                if (e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                if (!IsBrowserExternalHttp(source)) return;
                if (!e.IsSuccess)
                {
                    await System.Threading.Tasks.Task.Delay(800);
                    if (!browserOpen || !ReferenceEquals(tab, ActiveBrowserTab) || generation != browserProbeGeneration) return;
                    source = tab.View.CoreWebView2.Source;
                    if (!IsBrowserExternalHttp(source)) return;
                    bool looksLoaded = await BrowserDocumentLooksLoadedAsync();
                    if (!browserOpen || generation != browserProbeGeneration) return;
                    if (looksLoaded)
                    {
                        bool vpnLoaded = await IsVpnRunningAsync();
                        if (!browserOpen || generation != browserProbeGeneration || !vpnLoaded) return;
                        await ProbeBrowserPageAsync(source, false, generation);
                        return;
                    }
                    await ProbeBrowserPageAsync(source, true, generation);
                    return;
                }
                bool vpnRunning = await IsVpnRunningAsync();
                if (!browserOpen || generation != browserProbeGeneration || !vpnRunning) return;
                await ProbeBrowserPageAsync(source, false, generation);
            }
            catch { }
        }

        private string BrowserAddressDisplay(string source)
        {
            if (string.IsNullOrEmpty(source)) return "";
            if (source.Equals("about:blank", StringComparison.OrdinalIgnoreCase)) return "";
            try
            {
                Uri sourceUri;
                Uri baseUri;
                if (Uri.TryCreate(source, UriKind.Absolute, out sourceUri) &&
                    !string.IsNullOrEmpty(baseUrl) &&
                    Uri.TryCreate(baseUrl, UriKind.Absolute, out baseUri))
                {
                    if (string.Equals(sourceUri.Scheme, baseUri.Scheme, StringComparison.OrdinalIgnoreCase) &&
                        string.Equals(sourceUri.Host, baseUri.Host, StringComparison.OrdinalIgnoreCase) &&
                        sourceUri.Port == baseUri.Port)
                    {
                        // Стартовая страница приложения — показываем пустую строку с подсказкой.
                        return "";
                    }
                }
            }
            catch { }
            return source;
        }

        private void UpdateBrowserChrome(bool forceAddress)
        {
            try
            {
                if (browserWebView == null || browserWebView.CoreWebView2 == null) return;
                CoreWebView2 core = browserWebView.CoreWebView2;
                if (browserAddress != null && (forceAddress || !browserAddress.Focused))
                {
                    string shown = BrowserAddressDisplay(core.Source);
                    if (browserAddress.Text != shown) browserAddress.Text = shown;
                }
                if (browserBack != null) browserBack.Enabled = core.CanGoBack;
                if (browserForward != null) browserForward.Enabled = core.CanGoForward;
            }
            catch { }
        }

        private void BrowserGoBack()
        {
            try
            {
                if (browserWebView != null && browserWebView.CoreWebView2 != null && browserWebView.CoreWebView2.CanGoBack)
                {
                    browserWebView.CoreWebView2.GoBack();
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser back failed: " + ex.Message);
            }
        }

        private void BrowserGoForward()
        {
            try
            {
                if (browserWebView != null && browserWebView.CoreWebView2 != null && browserWebView.CoreWebView2.CanGoForward)
                {
                    browserWebView.CoreWebView2.GoForward();
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser forward failed: " + ex.Message);
            }
        }

        private void BrowserReloadPage()
        {
            try
            {
                if (browserWebView != null && browserWebView.CoreWebView2 != null)
                {
                    browserWebView.CoreWebView2.Reload();
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser reload failed: " + ex.Message);
            }
        }

        private void BrowserGoHome()
        {
            try
            {
                if (browserWebView != null && browserWebView.CoreWebView2 != null)
                {
                    BrowserTabInfo tab = ActiveBrowserTab;
                    if (tab != null)
                    {
                        tab.Url = BrowserHomeUrl;
                        tab.Title = "Браузер";
                        RenderBrowserTabs();
                    }
                    browserWebView.CoreWebView2.Navigate(BrowserHomeUrl);
                }
            }
            catch (Exception ex)
            {
                NativeLog("Browser home failed: " + ex.Message);
            }
        }

        private string ResolveBrowserUrl(string raw)
        {
            string value = (raw ?? "").Trim();
            if (value.Length == 0) return BrowserHomeUrl;
            Uri uri;
            if (Uri.TryCreate(value, UriKind.Absolute, out uri) &&
                (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps) &&
                uri.Host.Length > 0)
            {
                return uri.AbsoluteUri;
            }
            bool hasWhitespace = false;
            foreach (char ch in value)
            {
                if (char.IsWhiteSpace(ch))
                {
                    hasWhitespace = true;
                    break;
                }
            }
            if (!hasWhitespace)
            {
                string lower = value.ToLowerInvariant();
                string candidate = value;
                if (lower.StartsWith("localhost", StringComparison.Ordinal) ||
                    lower.StartsWith("127.0.0.1", StringComparison.Ordinal) ||
                    lower.StartsWith("192.168.", StringComparison.Ordinal) ||
                    lower.StartsWith("10.", StringComparison.Ordinal))
                {
                    candidate = "http://" + value;
                }
                else if (value.IndexOf('.') > 0 && !value.EndsWith(".", StringComparison.Ordinal))
                {
                    candidate = "https://" + value;
                }
                if (Uri.TryCreate(candidate, UriKind.Absolute, out uri) &&
                    (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps) &&
                    uri.Host.Length > 0)
                {
                    return uri.AbsoluteUri;
                }
            }
            return "https://ya.ru/search/?text=" + Uri.EscapeDataString(value);
        }

        private void NavigateBrowserFromAddress()
        {
            if (browserAddress == null || browserWebView == null || browserWebView.CoreWebView2 == null) return;
            string target = ResolveBrowserUrl(browserAddress.Text);
            try
            {
                BrowserTabInfo tab = ActiveBrowserTab;
                if (tab != null)
                {
                    tab.Url = target;
                    try { if (!IsBrowserLocalUrl(target)) tab.Title = new Uri(target).Host; } catch { }
                    RenderBrowserTabs();
                }
                browserWebView.CoreWebView2.Navigate(target);
                browserWebView.Focus();
            }
            catch (Exception ex)
            {
                NativeLog("Browser navigate failed: " + ex.Message);
            }
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            NativeLog("OnFormClosing");
            try { SystemEvents.UserPreferenceChanged -= OnSystemPreferenceChanged; } catch { }
            if (shuttingDown) return;
            shuttingDown = true;
            SaveWindowState();
            try
            {
                if (browserAnimTimer != null)
                {
                    browserAnimTimer.Stop();
                    browserAnimTimer.Dispose();
                    browserAnimTimer = null;
                }
                for (int i = 0; i < browserTabs.Count; i++)
                {
                    DisposeBrowserTabView(browserTabs[i]);
                }
                browserTabs.Clear();
                browserWebView = null;
            }
            catch { }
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

        private sealed class BrowserStoreForm : Form
        {
            private readonly MainForm owner;
            private readonly WebView2 view;
            private readonly RoundedButton installButton;

            public BrowserStoreForm(MainForm ownerForm, CoreWebView2Environment environment)
            {
                owner = ownerForm;
                Text = owner.NativeT("Chrome Web Store — расширения", "Chrome Web Store — extensions", "Chrome Web Store — Erweiterungen", "Chrome Web Store — extensions", "Chrome 网上应用店 — 扩展", "Chrome ウェブストア — 拡張機能");
                Width = 1080;
                Height = 760;
                MinimumSize = new Size(820, 560);
                StartPosition = FormStartPosition.CenterParent;
                BackColor = Color.FromArgb(10, 16, 28);
                ForeColor = TextColor;
                Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);

                TableLayoutPanel root = new TableLayoutPanel();
                root.Dock = DockStyle.Fill;
                root.Margin = new Padding(0);
                root.Padding = new Padding(0);
                root.ColumnCount = 1;
                root.RowCount = 2;
                root.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
                root.RowStyles.Add(new RowStyle(SizeType.Absolute, 58F));
                root.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));

                TableLayoutPanel bar = new TableLayoutPanel();
                bar.Dock = DockStyle.Fill;
                bar.BackColor = Color.FromArgb(15, 24, 40);
                bar.Margin = new Padding(0);
                bar.Padding = new Padding(14, 10, 10, 10);
                bar.ColumnCount = 4;
                bar.RowCount = 1;
                bar.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
                bar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
                bar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 230F));
                bar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 170F));
                bar.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute, 46F));

                Label title = new Label();
                title.Dock = DockStyle.Fill;
                title.TextAlign = ContentAlignment.MiddleLeft;
                title.Text = "Chrome Web Store";
                title.ForeColor = Color.FromArgb(220, 231, 245);
                title.Font = new Font("Segoe UI", 12F, FontStyle.Bold);

                installButton = new RoundedButton();
                installButton.CornerRadius = 11;
                installButton.BorderThickness = 1;
                installButton.BorderColor = Color.FromArgb(58, 140, 184);
                installButton.Dock = DockStyle.Fill;
                installButton.Margin = new Padding(6, 0, 4, 0);
                installButton.BackColor = Color.FromArgb(24, 74, 102);
                installButton.ForeColor = Color.White;
                installButton.Font = new Font("Segoe UI", 9.2F, FontStyle.Bold);
                installButton.Cursor = Cursors.Hand;
                installButton.Text = owner.NativeT("Установить расширение", "Install extension", "Erweiterung installieren", "Installer l'extension", "安装扩展", "拡張機能をインストール");
                installButton.Click += async (sender, args) =>
                {
                    if (view == null || view.CoreWebView2 == null) return;
                    installButton.Enabled = false;
                    try { await owner.InstallExtensionFromStoreAsync(view.CoreWebView2.Source); }
                    finally { installButton.Enabled = true; }
                };

                RoundedButton localButton = new RoundedButton();
                localButton.CornerRadius = 11;
                localButton.BorderThickness = 1;
                localButton.BorderColor = Color.FromArgb(40, 58, 86);
                localButton.Dock = DockStyle.Fill;
                localButton.Margin = new Padding(4, 0, 4, 0);
                localButton.BackColor = Color.FromArgb(22, 35, 56);
                localButton.ForeColor = TextColor;
                localButton.Font = new Font("Segoe UI", 9.2F, FontStyle.Regular);
                localButton.Cursor = Cursors.Hand;
                localButton.Text = owner.NativeT("Из файла…", "From file…", "Aus Datei…", "Depuis un fichier…", "从文件…", "ファイルから…");
                localButton.Click += async (sender, args) =>
                {
                    localButton.Enabled = false;
                    try { await owner.InstallBrowserExtensionAsync(); }
                    finally { localButton.Enabled = true; }
                };

                RoundedButton closeButton = new RoundedButton();
                closeButton.CornerRadius = 11;
                closeButton.BorderThickness = 1;
                closeButton.BorderColor = Color.FromArgb(40, 58, 86);
                closeButton.Dock = DockStyle.Fill;
                closeButton.Margin = new Padding(4, 0, 0, 0);
                closeButton.BackColor = Color.FromArgb(22, 35, 56);
                closeButton.ForeColor = TextColor;
                closeButton.Text = "✕";
                closeButton.Font = new Font("Segoe UI Symbol", 10F, FontStyle.Regular);
                closeButton.Cursor = Cursors.Hand;
                closeButton.Click += delegate { Close(); };

                bar.Controls.Add(title, 0, 0);
                bar.Controls.Add(installButton, 1, 0);
                bar.Controls.Add(localButton, 2, 0);
                bar.Controls.Add(closeButton, 3, 0);

                view = new WebView2();
                view.Dock = DockStyle.Fill;
                view.DefaultBackgroundColor = Color.FromArgb(255, 255, 255);

                root.Controls.Add(bar, 0, 0);
                root.Controls.Add(view, 0, 1);
                Controls.Add(root);

                Shown += async (sender, args) =>
                {
                    try
                    {
                        await view.EnsureCoreWebView2Async(environment);
                        CoreWebView2 core = view.CoreWebView2;
                        core.Settings.IsStatusBarEnabled = false;
                        core.Settings.AreDevToolsEnabled = false;
                        core.Settings.AreDefaultContextMenusEnabled = true;
                        core.Settings.IsZoomControlEnabled = true;
                        core.Settings.AreBrowserAcceleratorKeysEnabled = true;
                        core.NewWindowRequested += (s, e) =>
                        {
                            e.Handled = true;
                            try
                            {
                                if (!string.IsNullOrEmpty(e.Uri) && (e.Uri.StartsWith("http://", StringComparison.OrdinalIgnoreCase) || e.Uri.StartsWith("https://", StringComparison.OrdinalIgnoreCase)))
                                {
                                    core.Navigate(e.Uri);
                                }
                            }
                            catch { }
                        };
                        core.DocumentTitleChanged += (s, e) =>
                        {
                            try
                            {
                                string pageTitle = core.DocumentTitle;
                                Text = string.IsNullOrEmpty(pageTitle) ? "Chrome Web Store" : pageTitle + " — Chrome Web Store";
                            }
                            catch { }
                        };
                        core.Navigate("https://chromewebstore.google.com/category/extensions?hl=ru");
                    }
                    catch (Exception ex)
                    {
                        NativeLog("Extension store init failed: " + ex);
                        MessageBox.Show(this, "Не удалось открыть Chrome Web Store.\r\n" + ex.Message, "Расширения", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    }
                };
                FormClosed += delegate
                {
                    try { view.Dispose(); } catch { }
                };
            }
        }

        private sealed class InstalledExtensionsForm : Form
        {
            private readonly MainForm owner;
            private readonly CoreWebView2Profile profile;
            private readonly ListView list;
            private readonly RoundedButton toggleButton;
            private readonly RoundedButton removeButton;
            private readonly Label hint;
            private readonly List<CoreWebView2BrowserExtension> items = new List<CoreWebView2BrowserExtension>();

            public InstalledExtensionsForm(MainForm ownerForm, CoreWebView2Profile browserProfile)
            {
                owner = ownerForm;
                profile = browserProfile;
                Text = owner.NativeT("Установленные расширения", "Installed extensions", "Installierte Erweiterungen", "Extensions installées", "已安装的扩展", "インストール済み拡張機能");
                Width = 820;
                Height = 540;
                MinimumSize = new Size(680, 440);
                StartPosition = FormStartPosition.CenterParent;
                BackColor = Color.FromArgb(10, 16, 28);
                ForeColor = TextColor;
                Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);

                TableLayoutPanel root = new TableLayoutPanel();
                root.Dock = DockStyle.Fill;
                root.Margin = new Padding(0);
                root.Padding = new Padding(14);
                root.ColumnCount = 1;
                root.RowCount = 4;
                root.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 100F));
                root.RowStyles.Add(new RowStyle(SizeType.Absolute, 42F));
                root.RowStyles.Add(new RowStyle(SizeType.Absolute, 38F));
                root.RowStyles.Add(new RowStyle(SizeType.Percent, 100F));
                root.RowStyles.Add(new RowStyle(SizeType.Absolute, 50F));

                Label title = new Label();
                title.Dock = DockStyle.Fill;
                title.TextAlign = ContentAlignment.MiddleLeft;
                title.Text = Text;
                title.ForeColor = Color.FromArgb(224, 235, 248);
                title.Font = new Font("Segoe UI", 13F, FontStyle.Bold);

                hint = new Label();
                hint.Dock = DockStyle.Fill;
                hint.TextAlign = ContentAlignment.MiddleLeft;
                hint.Text = owner.NativeT("Загрузка списка…", "Loading…", "Wird geladen…", "Chargement…", "正在加载…", "読み込み中…");
                hint.ForeColor = TextColor;

                list = new ListView();
                list.Dock = DockStyle.Fill;
                list.View = View.Details;
                list.FullRowSelect = true;
                list.MultiSelect = false;
                list.HideSelection = false;
                list.BackColor = Color.FromArgb(15, 24, 40);
                list.ForeColor = Color.FromArgb(220, 232, 247);
                list.BorderStyle = BorderStyle.None;
                list.Font = new Font("Segoe UI", 9.5F, FontStyle.Regular);
                list.Columns.Add(owner.NativeT("Название", "Name", "Name", "Nom", "名称", "名前"), 360);
                list.Columns.Add(owner.NativeT("Состояние", "Status", "Status", "État", "状态", "状態"), 140);
                list.Columns.Add("ID", 260);
                list.SelectedIndexChanged += delegate { UpdateButtons(); };
                list.DoubleClick += async delegate { await ToggleSelectedAsync(); };

                FlowLayoutPanel actions = new FlowLayoutPanel();
                actions.Dock = DockStyle.Fill;
                actions.FlowDirection = FlowDirection.LeftToRight;
                actions.WrapContents = false;
                actions.Padding = new Padding(0, 8, 0, 0);

                toggleButton = CreateActionButton(owner.NativeT("Отключить", "Disable", "Deaktivieren", "Désactiver", "禁用", "無効化"), 150);
                toggleButton.Click += async (sender, args) => { await ToggleSelectedAsync(); };
                removeButton = CreateActionButton(owner.NativeT("Удалить", "Remove", "Entfernen", "Supprimer", "删除", "削除"), 130);
                removeButton.Click += async (sender, args) => { await RemoveSelectedAsync(); };
                RoundedButton refreshButton = CreateActionButton(owner.NativeT("Обновить", "Refresh", "Aktualisieren", "Actualiser", "刷新", "更新"), 130);
                refreshButton.Click += async (sender, args) => { await LoadExtensionsAsync(); };
                RoundedButton storeButton = CreateActionButton(owner.NativeT("Chrome Web Store", "Chrome Web Store", "Chrome Web Store", "Chrome Web Store", "Chrome 网上应用店", "Chrome ウェブストア"), 190);
                storeButton.Click += delegate { owner.OpenBrowserExtensionStore(); };
                RoundedButton closeButton = CreateActionButton(owner.NativeT("Закрыть", "Close", "Schließen", "Fermer", "关闭", "閉じる"), 110);
                closeButton.Click += delegate { Close(); };
                actions.Controls.Add(toggleButton);
                actions.Controls.Add(removeButton);
                actions.Controls.Add(refreshButton);
                actions.Controls.Add(storeButton);
                actions.Controls.Add(closeButton);

                root.Controls.Add(title, 0, 0);
                root.Controls.Add(hint, 0, 1);
                root.Controls.Add(list, 0, 2);
                root.Controls.Add(actions, 0, 3);
                Controls.Add(root);
                UpdateButtons();
                Shown += async (sender, args) => { await LoadExtensionsAsync(); };
            }

            private RoundedButton CreateActionButton(string text, int width)
            {
                RoundedButton button = new RoundedButton();
                button.CornerRadius = 11;
                button.BorderThickness = 1;
                button.BorderColor = Color.FromArgb(40, 58, 86);
                button.BackColor = Color.FromArgb(22, 35, 56);
                button.ForeColor = TextColor;
                button.Font = new Font("Segoe UI", 9.2F, FontStyle.Regular);
                button.Size = new Size(width, 36);
                button.Margin = new Padding(0, 0, 8, 0);
                button.Text = text;
                button.Cursor = Cursors.Hand;
                return button;
            }

            private void UpdateButtons()
            {
                bool selected = list.SelectedIndices.Count > 0 && list.SelectedIndices[0] < items.Count;
                toggleButton.Enabled = selected;
                removeButton.Enabled = selected;
                if (!selected) return;
                CoreWebView2BrowserExtension ext = items[list.SelectedIndices[0]];
                toggleButton.Text = ext.IsEnabled
                    ? owner.NativeT("Отключить", "Disable", "Deaktivieren", "Désactiver", "禁用", "無効化")
                    : owner.NativeT("Включить", "Enable", "Aktivieren", "Activer", "启用", "有効化");
            }

            private async System.Threading.Tasks.Task LoadExtensionsAsync()
            {
                try
                {
                    toggleButton.Enabled = false;
                    removeButton.Enabled = false;
                    hint.Text = owner.NativeT("Загрузка списка…", "Loading…", "Wird geladen…", "Chargement…", "正在加载…", "読み込み中…");
                    IReadOnlyList<CoreWebView2BrowserExtension> loaded = await profile.GetBrowserExtensionsAsync();
                    items.Clear();
                    list.Items.Clear();
                    for (int i = 0; i < loaded.Count; i++)
                    {
                        CoreWebView2BrowserExtension ext = loaded[i];
                        items.Add(ext);
                        ListViewItem row = new ListViewItem(string.IsNullOrEmpty(ext.Name) ? ext.Id : ext.Name);
                        row.SubItems.Add(ext.IsEnabled
                            ? owner.NativeT("Включено", "Enabled", "Aktiviert", "Activée", "已启用", "有効")
                            : owner.NativeT("Отключено", "Disabled", "Deaktiviert", "Désactivée", "已禁用", "無効"));
                        row.SubItems.Add(ext.Id);
                        list.Items.Add(row);
                    }
                    hint.Text = loaded.Count == 0
                        ? owner.NativeT("Установленных расширений пока нет. Откройте Chrome Web Store кнопкой 🧩.", "No installed extensions yet. Open Chrome Web Store with the 🧩 button.", "Noch keine Erweiterungen installiert. Öffnen Sie den Chrome Web Store über 🧩.", "Aucune extension installée. Ouvrez le Chrome Web Store avec 🧩.", "尚未安装扩展。请点击 🧩 打开 Chrome 网上应用店。", "インストール済みの拡張機能はありません。🧩 から Chrome ウェブストアを開いてください。")
                        : string.Format(owner.NativeT("Установлено расширений: {0}", "Installed extensions: {0}", "Installierte Erweiterungen: {0}", "Extensions installées : {0}", "已安装扩展：{0}", "インストール済み拡張機能：{0}"), loaded.Count);
                    UpdateButtons();
                }
                catch (Exception ex)
                {
                    NativeLog("Get browser extensions failed: " + ex);
                    hint.Text = owner.NativeT("Не удалось получить список расширений.", "Failed to load extensions.", "Erweiterungen konnten nicht geladen werden.", "Impossible de charger les extensions.", "无法加载扩展列表。", "拡張機能一覧を取得できません。");
                }
            }

            private async System.Threading.Tasks.Task ToggleSelectedAsync()
            {
                if (list.SelectedIndices.Count == 0) return;
                int index = list.SelectedIndices[0];
                if (index < 0 || index >= items.Count) return;
                try
                {
                    toggleButton.Enabled = false;
                    await items[index].EnableAsync(!items[index].IsEnabled);
                }
                catch (Exception ex) { NativeLog("Toggle extension failed: " + ex); }
                await LoadExtensionsAsync();
            }

            private async System.Threading.Tasks.Task RemoveSelectedAsync()
            {
                if (list.SelectedIndices.Count == 0) return;
                int index = list.SelectedIndices[0];
                if (index < 0 || index >= items.Count) return;
                CoreWebView2BrowserExtension ext = items[index];
                string name = string.IsNullOrEmpty(ext.Name) ? ext.Id : ext.Name;
                if (MessageBox.Show(this, owner.NativeT("Удалить расширение «", "Remove extension \"", "Erweiterung entfernen \"", "Supprimer l'extension « ", "删除扩展“", "拡張機能を削除「") + name + owner.NativeT("»?", "\"?", "\"?", " » ?", "”？", "」？"), Text, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) return;
                try
                {
                    removeButton.Enabled = false;
                    await ext.RemoveAsync();
                }
                catch (Exception ex) { NativeLog("Remove extension failed: " + ex); }
                await LoadExtensionsAsync();
            }
        }
    }
}
