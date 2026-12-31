'use strict';
/* IP fixo só do programa (Windows): acrescenta um segundo endereço à placa de rede. O automático (DHCP) continua valendo para a internet. */
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const num = (ip) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0), text = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
const isIp = (ip) => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split('.').every((x) => Number(x) <= 255);
const maskOf = (prefix) => text(2 ** 32 - 2 ** (32 - prefix)), netOf = (ip, prefix) => Math.floor(num(ip) / 2 ** (32 - prefix));

const INFO = `$ErrorActionPreference='SilentlyContinue';[Console]::OutputEncoding=[Text.Encoding]::UTF8
$n=@(Get-NetIPConfiguration|?{$_.NetAdapter.Status -eq 'Up' -and $_.IPv4Address}|%{$i=Get-NetIPInterface -InterfaceIndex $_.InterfaceIndex -AddressFamily IPv4
@{index=[int]$_.InterfaceIndex;alias="$($_.InterfaceAlias)";gateway="$(@($_.IPv4DefaultGateway)[0].NextHop)";dhcp="$($i.Dhcp)";metric=[int]$i.InterfaceMetric;ips=@(@($_.IPv4Address)|%{@{ip="$($_.IPAddress)";prefix=[int]$_.PrefixLength}})}})
@{build=[Environment]::OSVersion.Version.Build;nets=$n}|ConvertTo-Json -Depth 6 -Compress`;
const PROBE = (list) => `[Console]::OutputEncoding=[Text.Encoding]::UTF8;$t=@();foreach($a in ${list.map((x) => `'${x}'`).join(',')}){$p=New-Object Net.NetworkInformation.Ping;$u=$false;try{$u=$p.Send($a,500).Status -eq 'Success'}catch{};if(-not $u){$k=Get-NetNeighbor -IPAddress $a -ErrorAction SilentlyContinue|?{$_.LinkLayerAddress -and $_.LinkLayerAddress -notmatch '^(00-?){6}$' -and "$($_.State)" -in 'Reachable','Stale','Delay','Probe','Permanent'};if($k){$u=$true}};if(-not $u){$t+=$a;break}};ConvertTo-Json -Compress @{free=@($t)}`;
const HEAD = (file) => `$ErrorActionPreference='Stop';$f='${file.replace(/'/g, "''")}';$r=@{ok=$false;why='';co=$false};function N{$o=& netsh.exe @args 2>&1;if($LASTEXITCODE){throw "netsh: $o"}};function D($i){"$((Get-NetIPInterface -InterfaceIndex $i -AddressFamily IPv4).Dhcp)"}`;
const SAVE = `[IO.File]::WriteAllText($f,($r|ConvertTo-Json -Compress))`;
// Se algo falhar no meio, volta tudo como estava, inclusive o DHCP.
const FIX = (file, index, ip, mask) => `${HEAD(file)}
$i=${index};$ip='${ip}';$b='';$add=$false
try{$b=D $i
if($b -eq 'Enabled'){N interface ipv4 set interface $i dhcpstaticipcoexistence=enabled;$r.co=$true}
N interface ipv4 add address name=$i address=$ip mask=${mask} skipassource=true;$add=$true
$s='';for($k=0;$k -lt 20;$k++){Start-Sleep -Milliseconds 500;$s="$((Get-NetIPAddress -IPAddress $ip -ErrorAction SilentlyContinue).AddressState)";if($s -in 'Preferred','Duplicate'){break}}
if($s -eq 'Duplicate'){throw 'duplicado'};if($s -ne 'Preferred'){throw "estado $s"}
if($b -eq 'Enabled' -and (D $i) -ne 'Enabled'){throw 'dhcp'}
$r.ok=$true}catch{$r.why="$_";$ErrorActionPreference='Continue'
if($add){& netsh.exe interface ipv4 delete address name=$i address=$ip|Out-Null}
if($b -eq 'Enabled'){if((D $i) -ne 'Enabled'){& netsh.exe interface ipv4 set address name=$i source=dhcp|Out-Null};& netsh.exe interface ipv4 set interface $i dhcpstaticipcoexistence=disabled|Out-Null}}
${SAVE}`;
const UNDO = (file, ip, co) => `${HEAD(file)}
try{$a=Get-NetIPAddress -IPAddress '${ip}' -ErrorAction SilentlyContinue
if($a){$i=[int]@($a)[0].InterfaceIndex;N interface ipv4 delete address name=$i address=${ip}
${co ? "if(@(Get-NetIPAddress -InterfaceIndex $i -AddressFamily IPv4 -ErrorAction SilentlyContinue|?{\"$($_.PrefixOrigin)\" -eq 'Manual'}).Count -eq 0){& netsh.exe interface ipv4 set interface $i dhcpstaticipcoexistence=disabled|Out-Null}" : ''}}
$r.ok=$true}catch{$r.why="$_"}
${SAVE}`;

/* Firewall do Windows: o programa pode receber o celular na rede de agora? (perfis: 1 domínio, 2 privada, 4 pública) */
const quote = (x) => `'${String(x).replace(/'/g, "''")}'`;
const WALL = (exe) => `[Console]::OutputEncoding=[Text.Encoding]::UTF8;$x=${quote(exe)};$p=New-Object -ComObject HNetCfg.FwPolicy2;$now=[int]$p.CurrentProfileTypes;$on=$false;$all=$false;foreach($k in 1,2,4){if($now -band $k){if($p.FirewallEnabled($k)){$on=$true};if($p.BlockAllInboundTraffic($k)){$all=$true}}}
$allow=0;$block=0;foreach($r in $p.Rules){if($r.Direction -eq 1 -and $r.Enabled -and $r.ApplicationName -and $r.ApplicationName -ieq $x -and $r.Protocol -in 6,256){if($r.Action -eq 1){$allow=$allow -bor $r.Profiles}else{$block=$block -bor $r.Profiles}}}
ConvertTo-Json -Compress @{on=$on;all=$all;public=[bool]($now -band 4);ok=(-not $on) -or ((-not $all) -and (($allow -band $now) -eq $now) -and -not ($block -band $now))}`;
const OPEN = (file, exe) => `${HEAD(file)}
$x=${quote(exe)}
try{Get-NetFirewallApplicationFilter|?{$_.Program -ieq $x}|Get-NetFirewallRule|?{"$($_.Direction)" -eq 'Inbound' -and ("$($_.Action)" -eq 'Block' -or $_.DisplayName -eq 'DS-Projetor (rede local)')}|Remove-NetFirewallRule
New-NetFirewallRule -DisplayName 'DS-Projetor (rede local)' -Description 'Celular, TV e palco pela rede local' -Direction Inbound -Action Allow -Program $x -Protocol TCP -Profile Any -RemoteAddress LocalSubnet|Out-Null
$r.ok=$true}catch{$r.why="$_"}
${SAVE}`;

class NetFix {
  constructor(dir, log = () => {}) { this.dir = dir; this.log = log; this.busy = false; }
  run(args, ms = 30000) {
    return new Promise((resolve) => {
      let out = ''; const proc = spawn('powershell.exe', ['-NoProfile', '-NoLogo', '-NonInteractive', '-ExecutionPolicy', 'Bypass', ...args], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
      const timer = setTimeout(() => proc.kill(), ms); proc.stdout.setEncoding('utf8'); proc.stdout.on('data', (x) => { out += x; });
      proc.on('error', () => { clearTimeout(timer); resolve({ code: -1, out: '' }); }); proc.on('close', (code) => { clearTimeout(timer); resolve({ code, out }); });
    });
  }
  encoded(script) { return ['-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')]; }
  async read(script, ms) { const { out } = await this.run(this.encoded('$ProgressPreference="SilentlyContinue";' + script), ms); try { return JSON.parse(out.trim()); } catch { return null; } }
  /** Pede a permissão do Windows (janela azul) e roda o script como administrador. */
  async admin(make) {
    fs.mkdirSync(this.dir, { recursive: true }); const file = path.join(this.dir, 'ip-' + Date.now() + '.json');
    const [, code] = this.encoded('$ProgressPreference="SilentlyContinue";' + make(file));
    await this.run(this.encoded(`try{Start-Process powershell.exe -Verb RunAs -WindowStyle Hidden -Wait -ArgumentList '-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-EncodedCommand','${code}'}catch{exit 5}`), 180000);
    let result = null; try { result = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { /* recusou a permissão */ }
    try { fs.unlinkSync(file); } catch { /* não chegou a existir */ }
    this.log('ip fixo', JSON.stringify(result)); return result;
  }
  /** A rede em uso: a placa com saída para o roteador e menor métrica. */
  async network(fixed) {
    const data = await this.read(INFO); if (!data || !data.nets) return null;
    const nets = [].concat(data.nets).map((n) => ({ ...n, ips: [].concat(n.ips || []).filter((x) => isIp(x.ip) && !x.ip.startsWith('169.254.')) })).filter((n) => n.ips.length).sort((a, b) => Number(!a.gateway) - Number(!b.gateway) || a.metric - b.metric);
    const net = nets[0]; if (!net) return null;
    const main = net.ips.find((x) => x.ip !== fixed) || net.ips[0];
    return { build: data.build, index: net.index, alias: net.alias, gateway: net.gateway, dhcp: net.dhcp === 'Enabled', ip: main.ip, prefix: main.prefix };
  }
  /** Números no fim da faixa da rede: costumam ficar fora do que o roteador distribui. */
  candidates(net) {
    const size = 2 ** (32 - net.prefix), base = netOf(net.ip, net.prefix) * size, block = size > 256 ? Math.floor(num(net.ip) / 256) * 256 : base, out = [];
    for (let k = Math.min(size, 256) - 6; k > 1 && out.length < 12; k--) { const ip = text(block + k); if (ip !== net.ip && ip !== net.gateway) out.push(ip); }
    return out;
  }
  problem(net, ip) {
    const size = 2 ** (32 - net.prefix);
    if (!isIp(ip)) return 'Escreva o IP assim: 192.168.0.250.';
    if (netOf(ip, net.prefix) !== netOf(net.ip, net.prefix)) return `Este IP é de outra rede. Aqui ele precisa começar como ${net.ip.split('.').slice(0, 3).join('.')}.`;
    if (num(ip) % size === 0 || num(ip) % size === size - 1) return 'Este número é reservado da rede. Escolha outro.';
    if (ip === net.gateway) return 'Este é o IP do roteador. Escolha outro.';
    if (ip === net.ip) return 'Este é o IP automático deste computador, que pode mudar. Escolha outro número.';
    return '';
  }
  async free(list) { const r = await this.read(PROBE(list), 20000); return r ? [].concat(r.free || [])[0] || '' : null; }
  async wall() { const r = await this.read(WALL(process.execPath), 30000); return r ? { ok: true, free: !!r.ok, public: !!r.public, all: !!r.all } : { ok: true, unknown: true }; }
  /** Libera só este programa, só para aparelhos da rede local. */
  async open() {
    if (this.busy) return { error: 'Ainda estou configurando a rede.' }; this.busy = true;
    try { const done = await this.admin((file) => OPEN(file, process.execPath)); return !done ? { error: 'O Windows não recebeu a permissão. Tente de novo e clique em Sim.' } : done.ok ? { ok: true } : { error: 'O Windows não aceitou a liberação. Se houver antivírus com firewall próprio, libere o DS-Projetor nele.' }; } finally { this.busy = false; }
  }
  async info(fixed) {
    const net = await this.network(fixed); if (!net) return { error: 'Este computador não está ligado a nenhuma rede. Conecte no Wi-Fi ou no cabo e tente de novo.' };
    return { ok: true, net, suggest: await this.free(this.candidates(net)) || '' };
  }
  async fix(ip, old) {
    if (this.busy) return { error: 'Ainda estou configurando a rede.' }; this.busy = true;
    try {
      const net = await this.network(old && old.ip); if (!net) return { error: 'Este computador não está ligado a nenhuma rede.' };
      const bad = this.problem(net, ip); if (bad) return { error: bad };
      if (net.dhcp && net.build < 15063) return { error: 'Este Windows é antigo demais para ter o IP automático e o fixo juntos. Reserve o IP no roteador.' };
      if (os.networkInterfaces() && Object.values(os.networkInterfaces()).flat().some((x) => x.address === ip)) return { ok: true, fixed: { ip, alias: net.alias, prefix: net.prefix, co: !!(old && old.co) } };
      if (!await this.free([ip])) return { error: 'Outro aparelho da rede já usa o IP ' + ip + '. Escolha outro número.' };
      const done = await this.admin((file) => FIX(file, net.index, ip, maskOf(net.prefix)));
      if (!done) return { error: 'O Windows não recebeu a permissão. Nada foi mudado. Tente de novo e clique em Sim.' };
      if (!done.ok) return { error: (/duplicado/.test(done.why) ? 'Outro aparelho já usa este IP. Escolha outro número.' : 'O Windows não aceitou o IP fixo.') + ' A rede voltou como estava.' };
      return { ok: true, fixed: { ip, alias: net.alias, prefix: net.prefix, co: !!done.co } };
    } finally { this.busy = false; }
  }
  async undo(fixed) {
    if (this.busy) return { error: 'Ainda estou configurando a rede.' }; this.busy = true;
    try { const done = await this.admin((file) => UNDO(file, fixed.ip, fixed.co)); return !done ? { error: 'O Windows não recebeu a permissão. O IP fixo continua.' } : done.ok ? { ok: true } : { error: 'O Windows não conseguiu tirar o IP fixo.' }; } finally { this.busy = false; }
  }
}
/** Endereços do programa, com o IP fixo na frente quando ele vale na rede de agora. */
function order(list, fixed, interfaces = os.networkInterfaces()) {
  if (!fixed) return { list, state: '' };
  const all = Object.values(interfaces).flat().filter((x) => x && x.family === 'IPv4' && !x.internal), mine = list.filter((u) => u.includes('//' + fixed.ip + ':')), rest = list.filter((u) => !mine.includes(u));
  if (!mine.length) return { list, state: 'off' };
  // O endereço continua na placa mesmo em outra rede (ex.: em casa); ali ele não serve.
  const here = !rest.length || all.some((x) => x.address !== fixed.ip && netOf(x.address, fixed.prefix) === netOf(fixed.ip, fixed.prefix));
  return here ? { list: [...mine, ...rest], state: 'ok' } : { list: rest, state: 'other' };
}
module.exports = { WALL, OPEN, NetFix, order, FIX, UNDO, INFO, PROBE };
