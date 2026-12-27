// SouthRush as a small app of its own: puts the game into the user's app data folder and opens it in an app window of Chrome or Edge.
// Works completely offline. The window has its own browser profile: only there the music may begin before the first click.
// The game cannot reach the internet. If the player clicks a link on the page about Similaun+D, the title of the window changes for a moment;
// this program sees it and opens one of the three pages below in the normal browser. Nothing is opened without that click.
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("SouthRush")]
[assembly: AssemblyProduct("SouthRush")]
[assembly: AssemblyDescription("A rhythm run through South Tyrol")]
[assembly: AssemblyCompany("Miggimoto-san")]
[assembly: AssemblyCopyright("MIT License, Miggimoto-san")]
[assembly: AssemblyVersion("1.2.0.0")]

static class Launcher
{
    static string Browser(string exe)
    {
        foreach (RegistryKey root in new[] { Registry.CurrentUser, Registry.LocalMachine })
            using (RegistryKey k = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
            {
                string p = k == null ? null : k.GetValue(null) as string;
                if (p != null && File.Exists(p.Trim('"'))) return p.Trim('"');
            }
        return null;
    }

    // The game was called "Similaun+D Rush" before: its records come along once, only within this computer.
    static void Records(string local, string profile)
    {
        string old = Path.Combine(local, @"Similaun-Rush\window\Default\Local Storage\leveldb"), to = Path.Combine(profile, @"Default\Local Storage\leveldb");
        if (Directory.Exists(profile) || !Directory.Exists(old)) return;
        try
        {
            Directory.CreateDirectory(to);
            foreach (string f in Directory.GetFiles(old))
            {
                string name = Path.GetFileName(f); if (name == "LOCK") continue;
                using (var a = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                using (var b = File.Create(Path.Combine(to, name))) a.CopyTo(b);
            }
        }
        catch (IOException) { try { Directory.Delete(profile, true); } catch (IOException) { } } // then it starts with an empty list
    }

    static readonly string[,] Pages = {
        { "GitHub", "https://github.com/Miggimoto-san" },
        { "YouTube", "https://www.youtube.com/@SimilaunPlus" },
        { "Reddit", "https://www.reddit.com/user/New-Advisor-8001/" } };

    // Runs as long as the window of the game is open.
    static void Links(Process game)
    {
        string last = "";
        while (!game.WaitForExit(200))
        {
            game.Refresh();
            string title = game.MainWindowTitle;
            if (title == last) continue;
            last = title;
            for (int i = 0; i < Pages.GetLength(0); i++)
                if (title.StartsWith("SouthRush > " + Pages[i, 0], StringComparison.Ordinal))
                    try { Process.Start(new ProcessStartInfo(Pages[i, 1]) { UseShellExecute = true }); } catch (System.ComponentModel.Win32Exception) { }
        }
    }

    [STAThread]
    static void Main()
    {
        try
        {
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), dir = Path.Combine(local, "SouthRush");
            Directory.CreateDirectory(dir);
            string page = Path.Combine(dir, "southrush.html"), profile = Path.Combine(dir, "window");
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("southrush.html"))
            using (FileStream f = File.Create(page)) s.CopyTo(f);
            string url = new Uri(page).AbsoluteUri, browser = Browser("chrome.exe") ?? Browser("msedge.exe");
            if (browser == null) { Process.Start(page); return; }
            Records(local, profile);
            Process game = Process.Start(browser, "--app=\"" + url + "#app\" --user-data-dir=\"" + profile + "\" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check"
                + " --proxy-server=\"http://127.0.0.1:9\" --disable-background-networking --disable-component-update --disable-sync --no-pings --window-size=1280,800");
            if (game != null) Links(game);
        }
        catch (Exception e) { MessageBox.Show("SouthRush could not be started: " + e.Message, "SouthRush"); }
    }
}
