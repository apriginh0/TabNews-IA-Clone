import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const PROJECT_ROOT = process.cwd();
const HOST = '127.0.0.1';
const SERVER_START_TIMEOUT_MS = 20000;
const SERVER_STOP_TIMEOUT_MS = 5000;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, HOST, () => {
      const address = server.address();
      server.close((closeErr) => {
        if (closeErr) {
          reject(closeErr);
          return;
        }
        resolve(address.port);
      });
    });
  });
}

async function waitForServerReady(baseUrl, childProcess) {
  const deadline = Date.now() + SERVER_START_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (childProcess.exitCode !== null) {
      throw new Error(
        `Servidor Next.js encerrou prematuramente com código ${childProcess.exitCode}`
      );
    }

    try {
      const response = await fetch(baseUrl);
      await response.body?.cancel().catch(() => {});
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(
    `Servidor Next.js não respondeu dentro de ${SERVER_START_TIMEOUT_MS}ms`
  );
}

function stopServer(childProcess) {
  if (!childProcess || childProcess.exitCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      if (childProcess.exitCode === null) {
        childProcess.kill('SIGKILL');
      }
    }, SERVER_STOP_TIMEOUT_MS);

    childProcess.once('exit', () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    childProcess.kill('SIGTERM');
  });
}

describe('Rotas da aplicação em produção', () => {
  let serverProcess;
  let baseUrl;

  beforeAll(async () => {
    const port = await getFreePort();
    baseUrl = `http://${HOST}:${port}`;
    const nextBin = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'next');

    serverProcess = spawn(nextBin, ['start', '-p', String(port), '-H', HOST], {
      cwd: PROJECT_ROOT,
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: 'ignore',
    });

    await waitForServerReady(baseUrl, serverProcess);
  });

  afterAll(async () => {
    await stopServer(serverProcess);
  });

  it('retorna 200 na Home (/) e exibe "EM CONSTRUÇÃO"', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html.toUpperCase()).toContain('EM CONSTRUÇÃO');
  });

  it('retorna 404 para um endereço que não existe', async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe-404`);
    await response.body?.cancel().catch(() => {});

    expect(response.status).toBe(404);
  });
});
