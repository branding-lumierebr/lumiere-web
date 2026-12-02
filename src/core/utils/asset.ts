const base = import.meta.env.BASE_URL;

/**
 * Resolve um caminho da pasta `public` respeitando o `base` do Vite.
 * Em produção no GitHub Pages, `BASE_URL` é `/lumiere-web/`.
 */
export const asset = (path: string) => `${base}${path.replace(/^\//, "")}`;
