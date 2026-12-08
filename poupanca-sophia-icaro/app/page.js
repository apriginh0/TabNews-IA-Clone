import { Suspense } from 'react';
import Link from 'next/link';
import ConfettiBurst from './ConfettiBurst';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'TabNews — Em Construção',
  description:
    'Estamos neste exato momento reconstruindo o TabNews, um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto.',
};

const ORNAMENT = <div className="ornament">✦ ─── ✦ ─── ✦</div>;
const NUMBER_FORMATTER = new Intl.NumberFormat('pt-BR');
const FETCH_TIMEOUT_MS = 5000;

async function fetchTotalTabNewsContents() {
  try {
    const response = await fetch(
      'https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1',
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      }
    );

    // Only the pagination header is needed; discard the response body stream.
    response.body?.cancel().catch(() => {});

    if (!response.ok) {
      return null;
    }

    const totalHeader = response.headers.get('x-pagination-total-rows');
    if (!totalHeader) {
      return null;
    }

    const parsedTotal = Number(totalHeader);
    return Number.isFinite(parsedTotal) ? parsedTotal : null;
  } catch {
    return null;
  }
}

async function TabNewsStats() {
  const totalConteudos = await fetchTotalTabNewsContents();

  return (
    <strong className="construction-stats-value">
      {totalConteudos !== null
        ? NUMBER_FORMATTER.format(totalConteudos)
        : 'Indisponível no momento'}
    </strong>
  );
}

function TabNewsStatsFallback() {
  return (
    <strong
      className="construction-stats-value construction-stats-loading"
      aria-live="polite"
    >
      Carregando...
    </strong>
  );
}

export default function HomePage() {
  return (
    <>
      <ConfettiBurst />
      <main className="page-wrapper construction-page">
        {ORNAMENT}

        <header className="card-header">
          <span className="construction-badge">Em Construção</span>
          <h1>TabNews</h1>
        </header>

        <section className="construction-content">
          <p className="construction-phrase">
            Estamos neste exato momento reconstruindo o TabNews, um lugar na
            internet para quem trabalha com tecnologia e precisa consumir
            conteúdos com valor concreto
          </p>

          <div className="construction-stats">
            <span className="construction-stats-label">
              Total de conteúdos publicados no TabNews:
            </span>
            <Suspense fallback={<TabNewsStatsFallback />}>
              <TabNewsStats />
            </Suspense>
          </div>

          <div className="construction-actions">
            <a
              href="https://www.tabnews.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="construction-link"
            >
              Visitar o site oficial do TabNews
            </a>
            <Link href="/investecal" className="construction-secondary-link">
              Acessar calculadora anterior (/investecal)
            </Link>
          </div>
        </section>

        {ORNAMENT}
      </main>
    </>
  );
}
