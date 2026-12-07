import ConfettiOnLoad from "./confetti-on-load";

// The page is prerendered and refreshed in the background, so requests are
// served from cache instead of waiting on the TabNews API.
export const revalidate = 300;

const TABNEWS_URL = "https://www.tabnews.com.br";
const TABNEWS_CONTENTS_URL = `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`;

async function getPublishedContentsCount(): Promise<number | null> {
  try {
    const response = await fetch(TABNEWS_CONTENTS_URL, {
      next: { revalidate },
      signal: AbortSignal.timeout(5_000),
    });

    if (!response.ok) {
      return null;
    }

    const header = response.headers.get("x-pagination-total-rows");

    if (header === null) {
      return null;
    }

    const total = Number(header);

    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const total = await getPublishedContentsCount();

  return (
    <main>
      <ConfettiOnLoad />
      <p className="eyebrow">Em construção</p>
      <h1>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </h1>
      <p className="count">
        <strong>{total === null ? "—" : total.toLocaleString("pt-BR")}</strong>{" "}
        conteúdos publicados no TabNews
      </p>
      <a className="link" href={TABNEWS_URL} target="_blank" rel="noreferrer">
        Visitar o site oficial
      </a>
    </main>
  );
}
