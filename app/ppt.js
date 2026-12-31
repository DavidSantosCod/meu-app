/* Ponte com o PowerPoint instalado no Windows: um PowerShell fica aberto e recebe um pedido por linha. */
'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const SCRIPT = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
$script:app = $null; $script:pres = $null; $script:thumbs = 0
function Send($o) { [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress)); [Console]::Out.Flush() }
# Devolve o teclado ao painel do operador, se a apresentacao estiver em outro monitor (com um monitor so, ela ficaria coberta).
Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public static class DsFoco {
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, IntPtr p);
  [DllImport("user32.dll")] static extern bool AttachThreadInput(uint a, uint b, bool on);
  [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr h, uint f);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();
  public static bool Voltar(long painel, long show) {
    IntPtr p = new IntPtr(painel), s = new IntPtr(show);
    if (!IsWindow(p) || !IsWindow(s) || MonitorFromWindow(p, 2) == MonitorFromWindow(s, 2)) return false;
    IntPtr f = GetForegroundWindow(); if (f == p) return true;
    uint me = GetCurrentThreadId(), other = GetWindowThreadProcessId(f, IntPtr.Zero);
    bool joined = other != 0 && other != me && AttachThreadInput(me, other, true);
    bool ok = SetForegroundWindow(p);
    if (joined) AttachThreadInput(me, other, false);
    return ok;
  }
}
'@
function Back($panel, $show) { try { if ($panel) { [void][DsFoco]::Voltar([long]$panel, [long]$show) } } catch { } }
function BackShow($panel) { try { $w = Win; if ($null -ne $w) { Start-Sleep -Milliseconds 250; Back $panel $w.HWND } } catch { } }
function Outside { Get-Process | Where-Object { $_.MainWindowTitle -match 'Impress|Apresenta|Presenta|Slide' -and $_.ProcessName -notmatch 'DS-Projetor|electron|POWERPNT' } | Select-Object -First 1 }
function App { if ($null -eq $script:app) { $script:app = New-Object -ComObject PowerPoint.Application }; $script:app }
function Win { $a = App; if ($a.SlideShowWindows.Count -gt 0) { $a.SlideShowWindows.Item(1) } else { $null } }
# O arquivo que nos abrimos e so de leitura: marcado como salvo, o PowerPoint nao pergunta se quer guardar ao sair.
function Quiet { if ($null -ne $script:pres) { try { $script:pres.Saved = -1 } catch { } } }
function Status {
  Quiet
  $w = Win
  if ($null -ne $w) { $p = $w.Presentation; @{ running = $true; name = $p.Name; slide = $w.View.CurrentShowPosition; total = $p.Slides.Count; thumbs = $script:thumbs } }
  else { @{ running = $false; name = ''; slide = 0; total = 0; thumbs = $script:thumbs } }
}
function Clean($dir) {
  $script:thumbs = 0
  try { Get-ChildItem -LiteralPath $dir -Filter *.png | Remove-Item -Force; Remove-Item -LiteralPath (Join-Path $dir 'textos.json') -Force } catch { }
}
function Texts($p, $dir) {
  try {
    $all = New-Object System.Collections.ArrayList
    foreach ($s in $p.Slides) {
      $t = ''
      foreach ($sh in $s.Shapes) { try { if ($sh.HasTextFrame -and $sh.TextFrame.HasText) { $t += $sh.TextFrame.TextRange.Text + [string][char]10 } } catch { } }
      [void]$all.Add($t)
    }
    [IO.File]::WriteAllText((Join-Path $dir 'textos.json'), (@{ t = $all.ToArray() } | ConvertTo-Json -Compress), (New-Object System.Text.UTF8Encoding $false))
  } catch { }
}
function Show($p) {
  $s = $p.SlideShowSettings
  $s.ShowType = 1
  try { $s.ShowPresenterView = 0 } catch { }
  $s.Run() | Out-Null
}
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line) { break }
  if ($line.Trim() -eq '') { continue }
  $id = 0; $data = $null
  try {
    $bytes = [Convert]::FromBase64String($line); $r = [Text.Encoding]::UTF8.GetString($bytes) | ConvertFrom-Json; $id = $r.id
    switch ($r.action) {
      'open' {
        $a = App
        Quiet; if ($a.SlideShowWindows.Count -gt 0) { $a.SlideShowWindows.Item(1).View.Exit() }
        if ($null -ne $script:pres) { Quiet; try { $script:pres.Close() } catch { }; $script:pres = $null }
        $script:pres = $a.Presentations.Open([string]$r.arg, -1, 0, 0)
        Clean $r.dir
        Show $script:pres
        BackShow $r.panel
      }
      'attach' {
        try { $script:app = [Runtime.InteropServices.Marshal]::GetActiveObject('PowerPoint.Application') } catch { throw 'O PowerPoint nao esta aberto.' }
        if ($script:app.SlideShowWindows.Count -eq 0) {
          if ($script:app.Presentations.Count -eq 0) { throw 'Nenhuma apresentacao aberta no PowerPoint.' }
          Show $script:app.ActivePresentation
        }
        Clean $r.dir
        BackShow $r.panel
      }
      # Textos e miniaturas vem depois, um pedido por vez, para os comandos de passar slide nao esperarem.
      'texts' { $w = Win; if ($null -ne $w) { Texts $w.Presentation $r.dir } }
      'big' { $w = Win; if ($null -ne $w) { $p = $w.Presentation; $n = [int]$r.arg; $h = [int](1600 * $p.PageSetup.SlideHeight / $p.PageSetup.SlideWidth); $p.Slides.Item($n).Export((Join-Path $r.dir "g$n.jpg"), 'JPG', 1600, $h) } }
      'thumb' { $w = Win; if ($null -ne $w) { $p = $w.Presentation; $n = [int]$r.arg; $h = [int](480 * $p.PageSetup.SlideHeight / $p.PageSetup.SlideWidth); $p.Slides.Item($n).Export((Join-Path $r.dir "$n.png"), 'PNG', 480, $h); $script:thumbs = $n } }
      # Primeiro slide como capa, sem mostrar nada na tela.
      'cover' {
        $a = App; $c = $a.Presentations.Open([string]$r.arg, -1, 0, 0)
        try { $h = [int](480 * $c.PageSetup.SlideHeight / $c.PageSetup.SlideWidth); $c.Slides.Item(1).Export((Join-Path $r.dir 'capa-nova.png'), 'PNG', 480, $h) } finally { try { $c.Saved = -1; $c.Close() } catch { } }
        $data = @{ running = $false }
      }
      'alive' { $w = Outside; $data = @{ running = ($null -ne $w) } }
      'next' { $w = Win; if ($null -ne $w) { $w.View.Next() } }
      'prev' { $w = Win; if ($null -ne $w) { $w.View.Previous() } }
      'goto' { $w = Win; if ($null -ne $w) { $w.View.GotoSlide([int]$r.arg) } }
      'close' {
        Quiet; $w = Win; if ($null -ne $w) { $w.View.Exit() }
        if ($null -ne $script:pres) { Quiet; try { $script:pres.Close() } catch { }; $script:pres = $null }
        $script:thumbs = 0
      }
      'status' { }
      'sendkey' {
        $w = Outside
        if ($null -eq $w) { throw 'Nao encontrei a janela da apresentacao. Deixe a apresentacao em tela cheia no outro programa.' }
        $shell = New-Object -ComObject WScript.Shell
        [void]$shell.AppActivate($w.Id); Start-Sleep -Milliseconds 150
        if ($r.arg -eq 'prev') { $shell.SendKeys('{PGUP}') } elseif ($r.arg -eq 'esc') { $shell.SendKeys('{ESC}') } else { $shell.SendKeys('{PGDN}') }
        Start-Sleep -Milliseconds 80; Back $r.panel $w.MainWindowHandle
        $data = @{ running = $true; name = $w.MainWindowTitle }
      }
      'soffice' {
        $exe = @([Environment]::GetEnvironmentVariable('ProgramFiles'), [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')) | Where-Object { $_ } | ForEach-Object { Join-Path $_ 'LibreOffice\program\soffice.exe' } | Where-Object { Test-Path $_ } | Select-Object -First 1
        if ($null -eq $exe) { throw 'O LibreOffice nao esta instalado neste computador.' }
        Start-Process -FilePath $exe -ArgumentList '--show', ('"' + [string]$r.arg + '"')
        $data = @{ running = $true; name = [IO.Path]::GetFileName([string]$r.arg) }
      }
    }
    if ($null -eq $data) { $data = Status }
    Send @{ id = $id; ok = $true; data = $data }
  } catch {
    $m = $_.Exception.Message
    if ($m -match 'RPC|0x800706|disconnected|desconectado') { $script:app = $null; $script:pres = $null }
    Send @{ id = $id; ok = $false; error = $m }
  }
}
`;

class PowerPoint {
  constructor(workDir, o = {}) {
    this.late = o.late || 'O PowerPoint demorou demais para responder.'; this.slow = o.slow || ['open', 'attach', 'cover']; this.slowMs = o.slowMs || 180000;
    this.dir = path.join(workDir, 'ppt'); fs.mkdirSync(this.dir, { recursive: true });
    this.script = path.join(workDir, o.file || 'ppt-ponte.ps1');
    fs.writeFileSync(this.script, '\ufeff' + (o.script || SCRIPT));
    this.proc = null; this.waiting = new Map(); this.nextId = 1; this.buffer = '';
  }
  ensure() {
    if (this.proc) return;
    const proc = spawn('powershell.exe', ['-NoProfile', '-NoLogo', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', this.script], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    this.proc = proc;
    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (chunk) => {
      this.buffer += chunk;
      let at;
      while ((at = this.buffer.indexOf('\n')) >= 0) {
        const line = this.buffer.slice(0, at).trim(); this.buffer = this.buffer.slice(at + 1);
        if (!line.startsWith('{')) continue;
        let message; try { message = JSON.parse(line); } catch { continue; }
        const wait = this.waiting.get(message.id);
        if (!wait) continue;
        this.waiting.delete(message.id); clearTimeout(wait.timer);
        if (message.ok) wait.resolve(message.data || {}); else wait.reject(new Error(friendly(message.error)));
      }
    });
    const fail = (reason) => { if (this.proc === proc) this.proc = null; for (const wait of this.waiting.values()) { clearTimeout(wait.timer); wait.reject(new Error(reason)); } this.waiting.clear(); };
    proc.on('error', () => fail('Não consegui abrir o PowerShell do Windows.'));
    proc.on('exit', () => fail('A ligação com o PowerPoint caiu. Tente de novo.'));
  }
  call(action, arg) {
    this.ensure();
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      const timer = setTimeout(() => { this.waiting.delete(id); reject(new Error(this.late)); }, this.slow.includes(action) ? this.slowMs : 15000);
      this.waiting.set(id, { resolve, reject, timer });
      try { this.proc.stdin.write(Buffer.from(JSON.stringify({ id, action, arg: arg == null ? '' : arg, dir: this.dir, panel: this.panel ? this.panel() : '' }), 'utf8').toString('base64') + '\n'); } catch { clearTimeout(timer); this.waiting.delete(id); reject(new Error('A ligação com o PowerPoint caiu. Tente de novo.')); }
    });
  }
  stop() { if (this.proc) { try { this.proc.stdin.end(); this.proc.kill(); } catch { /* já fechou */ } this.proc = null; } }
}
function friendly(message) {
  const text = String(message || '');
  if (/80040154|Class not registered|classe n.o registrada|CLSID/i.test(text)) return 'O PowerPoint não está instalado neste computador.';
  return text || 'O PowerPoint não respondeu.';
}
module.exports = { PowerPoint };
