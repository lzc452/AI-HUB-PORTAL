#!/usr/bin/env python3
"""Persistent single-session MCP capture for the public homepage.

Per the known craft trap: CLI commands do not share a page; open -> capture ->
states must run inside one MCP stdio session. Fresh private profile, guest only.
"""
import json
import pathlib
import select
import subprocess
import time

ROOT = pathlib.Path('/home/user/Doubao/chats/38455844138396418/site-reverse-expansion/craft')
CLI = pathlib.Path('/home/user/Doubao/chats/38455844138396418/craft-verification/craft-anything-0.6.1-linux-x86_64/bin/craft-anything-cli')
MCP = ROOT / 'mcp'
MCP.mkdir(parents=True, exist_ok=True)
PROJECT = MCP / 'project'
stderr_log = (MCP / 'session.stderr.log').open('w', encoding='utf-8')

proc = subprocess.Popen(
    [str(CLI), 'mcp', '--project', str(PROJECT), '--allow-run', '--deep', '--all-tools'],
    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=stderr_log,
    text=True, bufsize=1,
)
next_id = 1


def read_response(request_id, timeout=150):
    deadline = time.time() + timeout
    while time.time() < deadline:
        ready, _, _ = select.select([proc.stdout], [], [], max(0, deadline - time.time()))
        if not ready:
            break
        line = proc.stdout.readline()
        if not line:
            raise RuntimeError('MCP server closed stdout')
        try:
            message = json.loads(line)
        except json.JSONDecodeError:
            continue
        if message.get('id') == request_id:
            return message
    raise TimeoutError(f'MCP response {request_id} timed out')


def request(method, params, timeout=150):
    global next_id
    request_id = next_id
    next_id += 1
    proc.stdin.write(json.dumps({'jsonrpc': '2.0', 'id': request_id, 'method': method, 'params': params}, ensure_ascii=False) + '\n')
    proc.stdin.flush()
    return read_response(request_id, timeout)


def notify(method, params):
    proc.stdin.write(json.dumps({'jsonrpc': '2.0', 'method': method, 'params': params}, ensure_ascii=False) + '\n')
    proc.stdin.flush()


def call_tool(name, arguments, output_name, timeout=150):
    response = request('tools/call', {'name': name, 'arguments': arguments}, timeout)
    (MCP / output_name).write_text(json.dumps(response, ensure_ascii=False, indent=2), encoding='utf-8')
    return response


try:
    init = request('initialize', {
        'protocolVersion': '2025-06-18',
        'capabilities': {},
        'clientInfo': {'name': 'skillhub-round2-guest-verification', 'version': '1.0'},
    })
    (MCP / 'session-init.json').write_text(json.dumps(init, ensure_ascii=False, indent=2), encoding='utf-8')
    notify('notifications/initialized', {})

    call_tool('web_site_open', {
        'url': 'https://www.skillhub.cn/', 'width': 1440, 'height': 900,
        'settle_ms': 3000, 'headless': True, 'timeout_secs': 45,
    }, 'mcp-home-open.json')

    call_tool('web_site_capture', {
        'output_directory': str(MCP / 'home-site-capture'),
        'widths': [1440, 390], 'max_height': 12000,
        'include_html': True, 'noise_pass': False, 'timeout_secs': 90,
    }, 'mcp-home-capture.json', 180)

    call_tool('web_page_states_capture', {
        'output_directory': str(MCP / 'home-page-states'),
        'max_states': 6, 'width': 1440, 'timeout_secs': 90,
    }, 'mcp-home-states.json', 180)

    call_tool('web_site_close', {}, 'mcp-home-close.json', 30)
finally:
    try:
        proc.terminate()
        proc.wait(timeout=5)
    except Exception:
        proc.kill()
    stderr_log.close()

print(json.dumps({'status': 'done'}, ensure_ascii=False))
