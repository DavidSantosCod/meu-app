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
function App { if ($null -eq $script:app) { $script:app = New-Object -ComObject PowerPoint.Application }; $script:app }
function Win { $a = App; if ($a.SlideShowWindows.Count -gt 0) { $a.SlideShowWindows.Item(1) } else { $null } }
function Status {
  $w = Win
  if ($null -ne $w) { $p = $w.Presentation; @{ running = $true; name = $p.Name; slide = $w.View.CurrentShowPosition; total = $p.Slides.Count; thumbs = $script:thumbs } }
  else { @{ running = $false; name = ''; slide = 0; total = 0; thumbs = $script:thumbs } }
}
function Thumbs($p, $dir) {
  $script:thumbs = 0
  try {
    Get-ChildItem -LiteralPath $dir -Filter *.png | Remove-Item -Force
    $h = [int](480 * $p.PageSetup.SlideHeight / $p.PageSetup.SlideWidth); $n = $p.Slides.Count
    for ($i = 1; $i -le $n; $i++) { $p.Slides.Item($i).Export((Join-Path $dir "$i.png"), 'PNG', 480, $h) }
    $script:thumbs = $n
  } catch { }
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
        if ($a.SlideShowWindows.Count -gt 0) { $a.SlideShowWindows.Item(1).View.Exit() }
        if ($null -ne $script:pres) { try { $script:pres.Close() } catch { }; $script:pres = $null }
        $script:pres = $a.Presentations.Open([string]$r.arg, -1, 0, 0)
        Show $script:pres
        Texts $script:pres $r.dir
        Thumbs $script:pres $r.dir
      }
      'attach' {
        try { $script:app = [Runtime.InteropServices.Marshal]::GetActiveObject('PowerPoint.Application') } catch { throw 'O PowerPoint nao esta aberto.' }
        if ($script:app.SlideShowWindows.Count -eq 0) {
          if ($script:app.Presentations.Count -eq 0) { throw 'Nenhuma apresentacao aberta no PowerPoint.' }
          Show $script:app.ActivePresentation
        }
        Texts $script:app.SlideShowWindows.Item(1).Presentation $r.dir
        Thumbs $script:app.SlideShowWindows.Item(1).Presentation $r.dir
      }
      'next' { $w = Win; if ($null -ne $w) { $w.View.Next() } }
      'prev' { $w = Win; if ($null -ne $w) { $w.View.Previous() } }
      'goto' { $w = Win; if ($null -ne $w) { $w.View.GotoSlide([int]$r.arg) } }
      'close' {
        $w = Win; if ($null -ne $w) { $w.View.Exit() }
        if ($null -ne $script:pres) { try { $script:pres.Close() } catch { }; $script:pres = $null }
        $script:thumbs = 0
      }
      'status' { }
      'sendkey' {
        $w = Get-Process | Where-Object { $_.MainWindowTitle -match 'Impress|Apresenta|Presenta|Slide' -and $_.ProcessName -notmatch 'DS-Projetor|electron|POWERPNT' } | Select-Object -First 1
        if ($null -eq $w) { throw 'Nao encontrei a janela da apresentacao. Deixe a apresentacao em tela cheia no outro programa.' }
        $shell = New-Object -ComObject WScript.Shell
        [void]$shell.AppActivate($w.Id); Start-Sleep -Milliseconds 150
        if ($r.arg -eq 'prev') { $shell.SendKeys('{PGUP}') } else { $shell.SendKeys('{PGDN}') }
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
    this.late = o.late || 'O PowerPoint demorou demais para responder.'; this.slow = o.slow || ['open', 'attach']; this.slowMs = o.slowMs || 180000;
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
      try { this.proc.stdin.write(Buffer.from(JSON.stringify({ id, action, arg: arg == null ? '' : arg, dir: this.dir }), 'utf8').toString('base64') + '\n'); } catch { clearTimeout(timer); this.waiting.delete(id); reject(new Error('A ligação com o PowerPoint caiu. Tente de novo.')); }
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
