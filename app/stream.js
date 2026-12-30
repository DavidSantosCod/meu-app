/* Streamings (Netflix, Prime Video, Globoplay...): abre no navegador do computador, onde a pessoa já entrou na conta, e leva a janela para a tela do projetor.
   O navegador ignora posição e tela cheia pela linha de comando quando já está aberto; por isso a janela é posicionada pelo Windows. */
'use strict';
const { PowerPoint } = require('./ppt.js');

/** Serviços conhecidos: domínio → nome. Qualquer outro endereço https também é aceito, com o nome do site. */
const SERVICES = [
  [/(^|\.)netflix\.com$/, 'Netflix'], [/(^|\.)primevideo\.com$|(^|\.)amazon\.com(\.br)?$/, 'Prime Video'], [/(^|\.)disneyplus\.com$/, 'Disney+'], [/(^|\.)(hbo)?max\.com$/, 'HBO Max'],
  [/(^|\.)globoplay\.globo\.com$/, 'Globoplay'], [/(^|\.)paramountplus\.com$/, 'Paramount+'], [/(^|\.)tv\.apple\.com$/, 'Apple TV'], [/(^|\.)univervideo\.com$/, 'Univer Vídeo'], [/(^|\.)feliz7play\.com$/, 'Feliz7Play'],
  [/(^|\.)vimeo\.com$/, 'Vimeo'], [/(^|\.)crunchyroll\.com$/, 'Crunchyroll'], [/(^|\.)telecine\.com(\.br)?$/, 'Telecine'], [/(^|\.)mubi\.com$/, 'MUBI'], [/(^|\.)pluto\.tv$/, 'Pluto TV'], [/(^|\.)plex\.tv$/, 'Plex'],
  [/(^|\.)spotify\.com$/, 'Spotify'], [/(^|\.)deezer\.com$/, 'Deezer'], [/(^|\.)facebook\.com$|(^|\.)fb\.watch$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)twitch\.tv$/, 'Twitch'],
];
/** Acha o link dentro do texto colado ("Assista a X na Netflix https://...") e diz de que serviço é. */
function parseStream(text) {
  const raw = String(text || '').trim(), found = /https?:\/\/[^\s<>"']+/i.exec(raw), bare = !found && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw) ? 'https://' + raw : '';
  let url; try { url = new URL(found ? found[0] : bare); } catch { return null; }
  if (url.protocol === 'http:') url.protocol = 'https:';
  if (url.protocol !== 'https:' || url.username || url.password || !/\.[a-z]{2,}$/i.test(url.hostname)) return null;
  const known = SERVICES.find((s) => s[0].test(url.hostname));
  return { url: url.href, service: known ? known[1] : url.hostname.replace(/^www\./, ''), known: !!known };
}
/** O link de compartilhar da Netflix abre a ficha do filme; trocando por /watch/ ele já começa. */
function playUrl(href) {
  const url = new URL(href), m = /(^|\.)netflix\.com$/.test(url.hostname) && /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?title\/(\d+)/i.exec(url.pathname);
  return m ? 'https://www.netflix.com/watch/' + m[1] : url.href;
}
/** Título da página, sem o enfeite do site ("Assista a X | Site oficial Netflix" → X). */
async function titleOf(href) {
  const response = await fetch(href, { signal: AbortSignal.timeout(6000), headers: { 'Accept-Language': 'pt-BR,pt;q=0.9', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36' } });
  if (!response.ok) return '';
  const html = (await response.text()).slice(0, 600000), m = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']{2,200})/i.exec(html) || /<meta[^>]+content=["']([^"']{2,200})["'][^>]+property=["']og:title["']/i.exec(html) || /<title[^>]*>([^<]{2,200})/i.exec(html);
  if (!m) return '';
  return m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/gi, "'").replace(/^(assista? (a |ao |à )?|watch )/i, '').split(/\s+[|·–—]\s+/)[0].replace(/\s+-\s+(Netflix|Prime Video|Globoplay).*$/i, '').trim();
}

const SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
function Send($o) { [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress)); [Console]::Out.Flush() }
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class DsWin {
  public delegate bool EnumProc(IntPtr h, IntPtr p);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint cmd);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int w, int t, uint flags);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int index);
  [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c);
  public static void Dpi() { try { SetThreadDpiAwarenessContext(new IntPtr(-4)); } catch { } }
  public static long[] List(int[] pids) {
    var ids = new HashSet<uint>(); foreach (var p in pids) ids.Add((uint)p);
    var found = new List<long>();
    EnumWindows(delegate(IntPtr h, IntPtr z) {
      uint pid; GetWindowThreadProcessId(h, out pid);
      if (!ids.Contains(pid) || !IsWindowVisible(h) || GetWindow(h, 4) != IntPtr.Zero) return true;
      var s = new StringBuilder(64); GetClassName(h, s, 64); var c = s.ToString(); RECT r; GetWindowRect(h, out r);
      if ((c.StartsWith("Chrome_WidgetWin") || c == "MozillaWindowClass") && r.R - r.L > 200 && r.B - r.T > 150) found.Add(h.ToInt64());
      return true;
    }, IntPtr.Zero);
    return found.ToArray();
  }
  public static void Place(long h, int x, int y, int w, int t) { var p = new IntPtr(h); ShowWindow(p, 9); SetWindowPos(p, IntPtr.Zero, x, y, w, t, 0x0014); }
  public static void Top(long h) { var p = new IntPtr(h); SetWindowPos(p, IntPtr.Zero, 0, 0, 0, 0, 0x0013); }
  public static bool Front(long h) {
    var p = new IntPtr(h);
    for (int i = 0; i < 6; i++) {
      if (GetForegroundWindow() == p) return true;
      keybd_event(0x12, 0, 0, UIntPtr.Zero); SetForegroundWindow(p); keybd_event(0x12, 0, 2, UIntPtr.Zero);
      System.Threading.Thread.Sleep(90);
    }
    return GetForegroundWindow() == p;
  }
  public static void Key(byte vk) { uint e = vk >= 0x25 && vk <= 0x28 ? 1u : 0u; keybd_event(vk, 0, e, UIntPtr.Zero); System.Threading.Thread.Sleep(40); keybd_event(vk, 0, e | 2, UIntPtr.Zero); }
  public static bool Full(long h) { return (GetWindowLong(new IntPtr(h), -16) & 0x00C00000) != 0x00C00000; }
  public static void Close(long h) { PostMessage(new IntPtr(h), 0x0010, IntPtr.Zero, IntPtr.Zero); }
}
'@
[DsWin]::Dpi()
$script:h = 0; $script:name = ''; $script:mgr = $null; $script:asTask = $null
function Alive { $script:h -ne 0 -and [DsWin]::IsWindow([IntPtr]$script:h) }
function AppPath($exe) {
  foreach ($root in 'HKCU:', 'HKLM:') {
    $k = $root + '\Software\Microsoft\Windows\CurrentVersion\App Paths\' + $exe
    $p = (Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).'(default)'
    if ($p) { $p = $p.Trim('"'); if (Test-Path -LiteralPath $p) { return $p } }
  }
  return $null
}
function Pick($want) {
  $list = @(@('chrome', 'chrome.exe'), @('edge', 'msedge.exe'), @('brave', 'brave.exe'), @('firefox', 'firefox.exe'))
  $first = $want
  if ($want -eq 'auto' -or -not $want) {
    $id = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice' -ErrorAction SilentlyContinue).ProgId
    $first = if ($id -match 'Chrome') { 'chrome' } elseif ($id -match 'Brave') { 'brave' } elseif ($id -match 'Firefox') { 'firefox' } elseif ($id -match 'Edge') { 'edge' } else { 'chrome' }
  }
  foreach ($b in (@($list | Where-Object { $_[0] -eq $first }) + @($list | Where-Object { $_[0] -ne $first }))) {
    $p = AppPath $b[1]
    if ($p) { return @{ path = $p; proc = [IO.Path]::GetFileNameWithoutExtension($b[1]); id = $b[0] } }
    if ($want -ne 'auto' -and $want -and $b[0] -eq $want) { throw 'O navegador escolhido nas Configuracoes nao esta instalado neste computador.' }
  }
  throw 'Nao encontrei o Chrome, o Edge, o Brave nem o Firefox neste computador.'
}
function Wins($proc) { $ids = @(Get-Process -Name $proc -ErrorAction SilentlyContinue | ForEach-Object { $_.Id }); if ($ids.Count -eq 0) { return @() }; return @([DsWin]::List([int[]]$ids)) }
function Await($op, $type) {
  if ($null -eq $script:asTask) {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    $script:asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation${'`'}1' })[0]
  }
  $t = $script:asTask.MakeGenericMethod($type).Invoke($null, @($op)); if (-not $t.Wait(3000)) { throw 'demorou' }; $t.Result
}
# Controle de midia do Windows: pausa e toca sem depender do foco, e sabe se esta tocando.
function Session {
  try {
    if ($null -eq $script:mgr) {
      [void][Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
      $script:mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
    }
    $all = @($script:mgr.GetSessions() | Where-Object { $_.SourceAppUserModelId -match $script:name })
    if ($all.Count -eq 0) { return $null }
    $on = @($all | Where-Object { [string]$_.GetPlaybackInfo().PlaybackStatus -eq 'Playing' })
    if ($on.Count -gt 0) { return $on[0] }
    return $all[0]
  } catch { return $null }
}
function Press([byte]$vk) {
  $back = [DsWin]::GetForegroundWindow().ToInt64()
  if (-not [DsWin]::Front($script:h)) { throw 'O Windows nao deixou passar o comando para o navegador. Clique no video e use o teclado.' }
  [DsWin]::Key($vk); Start-Sleep -Milliseconds 120
  if ($back -ne 0 -and $back -ne $script:h) { [void][DsWin]::Front($back) }
}
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line) { break }
  if ($line.Trim() -eq '') { continue }
  $id = 0; $data = $null
  try {
    $r = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($line)) | ConvertFrom-Json; $id = $r.id; $a = $r.arg
    [DsWin]::Dpi()
    switch ($r.action) {
      'open' {
        $b = Pick ([string]$a.browser); $back = [DsWin]::GetForegroundWindow().ToInt64()
        if (Alive) { [DsWin]::Close($script:h); Start-Sleep -Milliseconds 300 }
        $script:h = 0; $script:name = $b.proc
        $before = @(Wins $b.proc)
        $flag = if ($b.id -eq 'firefox') { '-new-window' } else { '--new-window' }
        Start-Process -FilePath $b.path -ArgumentList $flag, ('"' + [string]$a.url + '"')
        for ($i = 0; $i -lt 80 -and $script:h -eq 0; $i++) {
          Start-Sleep -Milliseconds 250
          $new = @(Wins $b.proc | Where-Object { $before -notcontains $_ })
          if ($new.Count -gt 0) { $script:h = [long]$new[0] }
        }
        if ($script:h -eq 0) { throw 'O navegador abriu, mas nao encontrei a janela nova. Arraste-a para o projetor e aperte F11.' }
        $full = $false
        if ($a.full) {
          Start-Sleep -Milliseconds 500
          for ($n = 0; $n -lt 3 -and -not $full; $n++) {
            [DsWin]::Place($script:h, [int]$a.x, [int]$a.y, [int]$a.w, [int]$a.h); Start-Sleep -Milliseconds 350
            if ([DsWin]::Front($script:h)) { if (-not [DsWin]::Full($script:h)) { [DsWin]::Key(0x7A) } }
            for ($i = 0; $i -lt 8 -and -not $full; $i++) { Start-Sleep -Milliseconds 200; $full = [DsWin]::Full($script:h) }
          }
        }
        if ($back -ne 0) { [void][DsWin]::Front($back) }
        $data = @{ running = $true; full = $full; browser = $b.id }
      }
      'status' { $s = $null; if (Alive) { $s = Session }; $data = @{ running = [bool](Alive); known = ($null -ne $s); playing = ($null -ne $s -and [string]$s.GetPlaybackInfo().PlaybackStatus -eq 'Playing') } }
      'media' {
        if (-not (Alive)) { throw 'A janela do streaming foi fechada.' }
        $s = Session; $done = $false
        if ($null -ne $s) {
          $playing = [string]$s.GetPlaybackInfo().PlaybackStatus -eq 'Playing'
          if (([string]$a -eq 'pause' -and -not $playing) -or ([string]$a -eq 'play' -and $playing)) { $done = $true }
          elseif ($playing) { $done = Await ($s.TryPauseAsync()) ([bool]) } else { $done = Await ($s.TryPlayAsync()) ([bool]) }
        }
        # Sem o controle do Windows, a barra de espaco alterna tocar e pausar. Nunca as cegas para "pausar": poderia tocar.
        if (-not $done -and [string]$a -eq 'toggle') { Press 0x20; $done = $true }
        $data = @{ running = $true; done = [bool]$done }
      }
      'key' { if (-not (Alive)) { throw 'A janela do streaming foi fechada.' }; Press ([byte][int]$a); $data = @{ running = $true } }
      'top' { if (Alive) { [DsWin]::Top($script:h) }; $data = @{ running = [bool](Alive) } }
      'close' { if (Alive) { [DsWin]::Close($script:h) }; $script:h = 0; $data = @{ running = $false } }
    }
    Send @{ id = $id; ok = $true; data = $data }
  } catch { Send @{ id = $id; ok = $false; error = $_.Exception.Message } }
}
`;

class Streaming extends PowerPoint {
  constructor(workDir) { super(workDir, { script: SCRIPT, file: 'streaming-ponte.ps1', late: 'O navegador demorou demais para responder.', slow: ['open'], slowMs: 60000 }); }
}
module.exports = { Streaming, parseStream, playUrl, titleOf, SCRIPT };
