'use client';

import { useState, useRef, useEffect } from 'react';
import Chart from 'chart.js/auto';

// A cada mês, o dinheiro cresce 1,16% (no exemplo real: R$ 100 virou R$ 101,16)
const TAXA_MENSAL = 0.0116;

const ATALHOS = [
  { meses: 6, label: '6 meses' },
  { meses: 12, label: '1 ano' },
  { meses: 24, label: '2 anos' },
  { meses: 60, label: '5 anos' },
  { meses: 120, label: '10 anos' },
  { meses: 240, label: '20 anos' },
];

// Tabela regressiva do Imposto de Renda no Brasil
function aliquotaIR(meses) {
  if (meses <= 6) return 0.225;
  if (meses <= 12) return 0.2;
  if (meses <= 24) return 0.175;
  return 0.15;
}

// Calcula quanto o depósito vai render depois de N meses com juros compostos
function calcular(deposito, meses) {
  const valorBruto = deposito * Math.pow(1 + TAXA_MENSAL, meses);
  const ganhoBruto = valorBruto - deposito;
  const aliquota = aliquotaIR(meses);
  const ir = ganhoBruto * aliquota;
  const valorLiquido = valorBruto - ir;
  const ganhoLiquido = valorLiquido - deposito;
  const rentBruta = (valorBruto / deposito - 1) * 100;
  const rentLiquida = (valorLiquido / deposito - 1) * 100;

  return {
    deposito,
    meses,
    valorBruto,
    ganhoBruto,
    aliquota,
    ir,
    valorLiquido,
    ganhoLiquido,
    rentBruta,
    rentLiquida,
  };
}

function gerarSerie(deposito, totalMeses) {
  return Array.from({ length: totalMeses }, (_, i) =>
    calcular(deposito, i + 1)
  );
}

function formatBRL(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatPct(valor) {
  return '+' + valor.toFixed(2).replace('.', ',') + '%';
}

function parseInput(str) {
  const limpo = str.replace(/R\$/gi, '').replace(/\s+/g, '').trim();
  if (!limpo) return NaN;
  if (limpo.includes(',')) {
    return parseFloat(limpo.replace(/\./g, '').replace(',', '.'));
  }
  if (/^\d+\.\d{1,2}$/.test(limpo)) {
    return parseFloat(limpo);
  }
  return parseFloat(limpo.replace(/\./g, ''));
}

function formatarPeriodo(meses) {
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  if (anos === 0) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  if (resto === 0) return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  return `${anos} ${anos === 1 ? 'ano' : 'anos'} e ${resto} ${resto === 1 ? 'mês' : 'meses'}`;
}

function validar(deposito, meses) {
  if (isNaN(deposito) || deposito <= 0) {
    return 'Digite um valor de depósito válido e maior que zero 😊';
  }
  if (deposito > 10_000_000) {
    return 'O valor máximo é R$ 10.000.000,00';
  }
  if (!Number.isInteger(meses) || meses < 1 || meses > 600) {
    return 'Escolha um período entre 1 e 600 meses 📅';
  }
  return null;
}

export default function Home() {
  const [depositoStr, setDepositoStr] = useState('');
  const [mesesStr, setMesesStr] = useState('');
  const [erro, setErro] = useState('');
  const [simulacao, setSimulacao] = useState(null);

  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const resultadoRef = useRef(null);

  function executarCalculo(depTexto, mesesTexto) {
    const dep = parseInput(depTexto);
    const mes = /^\d+$/.test(mesesTexto.trim())
      ? parseInt(mesesTexto.trim(), 10)
      : NaN;
    const erroMsg = validar(dep, mes);

    if (erroMsg) {
      setErro(erroMsg);
      return;
    }

    setErro('');
    const resultado = calcular(dep, mes);
    const serie = gerarSerie(dep, mes);
    setSimulacao({ resultado, serie });
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      executarCalculo(depositoStr, mesesStr);
    }
  }

  function handleAtalho(meses) {
    const novoMeses = String(meses);
    setMesesStr(novoMeses);
    if (depositoStr.trim() && parseInput(depositoStr) > 0) {
      executarCalculo(depositoStr, novoMeses);
    }
  }

  function handleBlurDeposito() {
    const val = parseInput(depositoStr);
    if (!isNaN(val) && val > 0) {
      setDepositoStr(
        val.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      );
    }
  }

  useEffect(() => {
    if (!simulacao || !canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const { resultado, serie } = simulacao;
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: serie.map((s) => `Mês ${s.meses}`),
        datasets: [
          {
            label: 'Valor Bruto',
            data: serie.map((s) => s.valorBruto),
            borderColor: '#D4873A',
            backgroundColor: 'rgba(212, 135, 58, 0.08)',
            tension: 0.3,
            fill: true,
            pointRadius: serie.length > 36 ? 0 : 3,
          },
          {
            label: 'Valor Líquido',
            data: serie.map((s) => s.valorLiquido),
            borderColor: '#4A7C3F',
            backgroundColor: 'rgba(74, 124, 63, 0.08)',
            tension: 0.3,
            fill: true,
            pointRadius: serie.length > 36 ? 0 : 3,
          },
          {
            label: 'Depósito',
            data: serie.map(() => resultado.deposito),
            borderColor: '#A09080',
            borderDash: [6, 3],
            tension: 0,
            fill: false,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) =>
                `${ctx.dataset.label}: ${formatBRL(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 12,
              color: '#3B2F1E',
              font: { family: 'Courier Prime, monospace', size: 11 },
            },
            grid: { color: 'rgba(200, 169, 126, 0.25)' },
          },
          y: {
            ticks: {
              callback: (v) => formatBRL(v),
              color: '#3B2F1E',
              font: { family: 'Courier Prime, monospace', size: 11 },
            },
            grid: { color: 'rgba(200, 169, 126, 0.25)' },
          },
        },
      },
    });

    resultadoRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [simulacao]);

  return (
    <div className="page-wrapper">
      <header className="card-header">
        <div className="ornament" aria-hidden="true">
          ✦ ─────────────── ✦
        </div>
        <h1>🌟 Poupança de Sophia &amp; Ícaro 🌟</h1>
        <p className="subtitle">
          Feita com amor pelo papai para o futuro de vocês
        </p>
        <div className="ornament" aria-hidden="true">
          ✦ ─────────────── ✦
        </div>
      </header>

      <main className="card-main">
        <section className="secao-entrada" aria-label="Dados da simulação">
          <div className="campos-linha">
            <div className="campo-grupo">
              <label htmlFor="deposito">💰 Quanto você vai investir?</label>
              <div className="input-prefix">
                <span>R$</span>
                <input
                  type="text"
                  id="deposito"
                  inputMode="decimal"
                  placeholder="100,00"
                  aria-label="Valor do depósito em Reais"
                  value={depositoStr}
                  onChange={(e) => setDepositoStr(e.target.value)}
                  onBlur={handleBlurDeposito}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>

            <div className="campo-grupo">
              <label htmlFor="meses">📅 Por quantos meses?</label>
              <div className="input-suffix">
                <input
                  type="number"
                  id="meses"
                  min={1}
                  max={600}
                  placeholder="12"
                  aria-label="Período em meses"
                  value={mesesStr}
                  onChange={(e) => setMesesStr(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <span>meses</span>
              </div>
            </div>
          </div>

          <div
            className="atalhos-periodo"
            role="group"
            aria-label="Atalhos de período"
          >
            <span className="atalhos-label">Escolha rápida:</span>
            {ATALHOS.map((item) => (
              <button
                key={item.meses}
                type="button"
                className={`btn-atalho ${mesesStr.trim() === String(item.meses) ? 'active' : ''}`}
                onClick={() => handleAtalho(item.meses)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {erro && (
            <div className="mensagem-erro" role="alert" aria-live="assertive">
              {erro}
            </div>
          )}

          <button
            type="button"
            className="btn-principal"
            aria-label="Calcular rendimento da poupança"
            onClick={() => executarCalculo(depositoStr, mesesStr)}
          >
            ✨ Calcular meu rendimento
          </button>
        </section>

        {simulacao && (
          <>
            <section
              ref={resultadoRef}
              key={`${simulacao.resultado.deposito}-${simulacao.resultado.meses}`}
              className="secao-resultado fade-in"
              aria-label="Resultado da simulação"
              aria-live="polite"
            >
              <h2>
                📊 Resultado em {formatarPeriodo(simulacao.resultado.meses)}
              </h2>

              <div className="tabela-resultado">
                <div className="res-linha">
                  <span className="res-label">Depósito inicial</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {formatBRL(simulacao.resultado.deposito)}
                    </span>
                  </div>
                </div>
                <div className="res-linha">
                  <span className="res-label">Valor bruto acumulado</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {formatBRL(simulacao.resultado.valorBruto)}
                    </span>
                    <span className="res-pct">
                      {formatPct(simulacao.resultado.rentBruta)}
                    </span>
                  </div>
                </div>
                <div className="res-linha">
                  <span className="res-label">Alíquota de IR</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {(simulacao.resultado.aliquota * 100)
                        .toFixed(1)
                        .replace('.', ',')}
                      %
                    </span>
                  </div>
                </div>
                <div className="res-linha">
                  <span className="res-label">Imposto de Renda retido</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {formatBRL(simulacao.resultado.ir)}
                    </span>
                  </div>
                </div>
                <div className="res-separador" aria-hidden="true">
                  ── ✦ ──
                </div>
                <div className="res-linha res-destaque-verde">
                  <span className="res-label">💵 Valor líquido</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {formatBRL(simulacao.resultado.valorLiquido)}
                    </span>
                    <span className="res-pct">
                      {formatPct(simulacao.resultado.rentLiquida)}
                    </span>
                  </div>
                </div>
                <div className="res-linha res-destaque-dourado">
                  <span className="res-label">🎉 Seu ganho líquido</span>
                  <div className="res-valores-direita">
                    <span className="res-valor">
                      {formatBRL(simulacao.resultado.ganhoLiquido)}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section
              className="secao-grafico fade-in"
              aria-label="Gráfico de evolução"
            >
              <h2>📈 Evolução mês a mês</h2>
              <div className="grafico-container">
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label="Gráfico de evolução do investimento"
                />
              </div>
              <div className="grafico-legenda" aria-hidden="true">
                <span className="legenda-item laranja">■ Valor bruto</span>
                <span className="legenda-item verde">■ Valor líquido</span>
                <span className="legenda-item cinza">■ Depósito</span>
              </div>
            </section>

            <section
              className="secao-extrato fade-in"
              aria-label="Extrato mensal"
            >
              <h2>📋 Extrato Mensal</h2>
              <div className="extrato-scroll">
                <table id="tabela-extrato">
                  <thead>
                    <tr>
                      <th>Mês</th>
                      <th>Valor Bruto</th>
                      <th>IR (acum.)</th>
                      <th>Valor Líquido</th>
                      <th>Ganho Líquido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simulacao.serie.map((s, idx) => (
                      <tr
                        key={s.meses}
                        className="linha-extrato"
                        style={{
                          animationDelay: `${Math.min(idx * 20, 400)}ms`,
                        }}
                      >
                        <td>{s.meses}</td>
                        <td>{formatBRL(s.valorBruto)}</td>
                        <td>{formatBRL(s.ir)}</td>
                        <td className="destaque-verde">
                          {formatBRL(s.valorLiquido)}
                        </td>
                        <td className="destaque-dourado">
                          {formatBRL(s.ganhoLiquido)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="card-footer">
        <div className="ornament" aria-hidden="true">
          ✦ ─────────────── ✦
        </div>
        <p>
          Feito com amor pelo papai para <strong>Sophia &amp; Ícaro</strong> ❤️
        </p>
        <p className="frase-motivacional">
          &ldquo;Cada real poupado hoje é liberdade amanhã.&rdquo;
        </p>
        <p className="nota-tecnica">
          Taxas baseadas em dados reais · IR conforme tabela regressiva
          brasileira · 1,16% a.m. bruto
        </p>
        <div className="ornament" aria-hidden="true">
          ✦ ─────────────── ✦
        </div>
      </footer>
    </div>
  );
}
