export const HOST = "127.0.0.1";
export const PORT = Number(process.env.TEST_PORT ?? 3100);

export const BASE_URL = `http://${HOST}:${PORT}`;

// An address that is guaranteed not to have a page.
export const UNKNOWN_PATH = "/pagina-que-nao-existe";
