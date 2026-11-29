import { getStaticFiles, staticFile } from "remotion";
import { carregarFontes } from "./fontes";
import catalogo from "../livros.json";

// Identidade visual compartilhada pelos templates em estilo documentário.

export const COR = {
  verde: "#08271D",
  verdeFundo: "#04150F",
  verdeMedio: "#0F3A2B",
  dourado: "#D7A55B",
  douradoClaro: "#F1D7A6",
  papel: "#EFE6D2",
  tinta: "#0A0F0C",
} as const;

carregarFontes();
export const TITULO = "'Cormorant Garamond', serif";
export const TEXTO = "'EB Garamond', serif";

export const FPS = 30;
export const LARGURA = 1080;
export const ALTURA = 1920;

export type Livro = {
  numero: string;
  titulo: string;
  subtitulo?: string;
  autor: string;
  tradutor: string;
  idioma_original: string;
  ano_original?: string;
  capa?: string;
  sinopse?: string;
  status: string;
  /** Primeiro parágrafo da nossa tradução (formato "Começo do livro"). */
  abertura?: string;
  /** A mesma abertura na língua original (domínio público), com fonte em docs/fontes.md. */
  abertura_original?: string;
};

export const LIVROS = catalogo.livros as Livro[];

export const livroPorNumero = (numero: string): Livro => {
  const l = LIVROS.find((x) => x.numero === numero);
  if (!l) {
    throw new Error(`Livro nº ${numero} não existe em livros.json`);
  }
  return l;
};

/** Nome curto do autor para chamadas ("Dostoiévski"). */
export const sobrenome = (autor: string) => autor.split(" ").slice(-1)[0];

/** Slug do retrato em public/autores/<slug>.jpg. */
export const slugAutor = (autor: string) =>
  sobrenome(autor)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Capa em alta (public/capas/, copiada de capas/ da raiz por scripts/sincronizar_capas.py), se existir. */
export const capaLocal = (livro: Livro): string | undefined => {
  if (!livro.capa) {
    return undefined;
  }
  const nome = `capas/${livro.capa.split("/").pop()}`;
  return getStaticFiles().some((f) => f.name === nome) ? staticFile(nome) : undefined;
};
