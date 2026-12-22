// A thin client for MaterialCraft's command line (its headless tool server, JSON-RPC over stdio), so a material is a
// script anyone can run again:  MATERIALCRAFT=<path to materialcraft-cli> node marble.mjs <out-dir>
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
export async function open(root) {
  const p = spawn(process.env.MATERIALCRAFT || 'materialcraft-cli', ['mcp', '--headless', '--read-root', root, '--write-root', root], { stdio: ['pipe', 'pipe', 'ignore'] });
  let id = 0; const wait = new Map();
  createInterface({ input: p.stdout }).on('line', (l) => { let m; try { m = JSON.parse(l); } catch { return; } const w = wait.get(m.id); if (w) { wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } });
  const rpc = (method, params) => new Promise((a, b) => { wait.set(++id, [a, b]); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  await rpc('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'script', version: '1' } });
  p.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
  const call = async (name, args = {}) => { const t0 = Date.now(), r = await rpc('tools/call', { name, arguments: args }); if (process.env.MC_LOG) console.error(((Date.now() - t0) / 1000).toFixed(1) + 's', name, JSON.stringify(args).slice(0, 110)); const t = r.content?.find((c) => c.type === 'text')?.text; if (r.isError) throw new Error(name + ': ' + t); try { return JSON.parse(t); } catch { return t ?? r; } };
  // node(def, params, {port: id | [id, outPort]}) -> id
  const node = async (def, params = {}, inputs = {}) => { const { id } = await call('node_add', { def, params }); for (const [toPort, f] of Object.entries(inputs)) { const [from, fromPort] = Array.isArray(f) ? f : [f]; await call('node_connect', { from, to: id, toPort, ...(fromPort ? { fromPort } : {}) }); } return id; };
  return { call, node, close: () => p.kill() };
}
