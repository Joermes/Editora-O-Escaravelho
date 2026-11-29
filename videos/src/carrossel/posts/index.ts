import type React from "react";
import { CRISTAL_NATAL } from "./CristalNatal";
import { DOIS_DOSTOIEVSKIS } from "./DoisDostoievskis";
import { OUTRO_VOCE } from "./OutroVoce";

// Carrosséis autorais: cada um tem direção de arte própria (um arquivo por post).
// Composição "Post-<id>", painel de slides × 1080 por 1350; fatiar com
// python3 scripts/fatiar_carrossel.py --post <id>
export type Post = { id: string; slides: number; componente: React.FC; largura: number; altura: number };
export const POSTS: Post[] = [OUTRO_VOCE, DOIS_DOSTOIEVSKIS, CRISTAL_NATAL];
