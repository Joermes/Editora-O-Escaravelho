import type React from "react";
import { BLOCO1 } from "./Bloco1";
import { BLOCO2 } from "./Bloco2";
import { BLOCO3 } from "./Bloco3";
import { BLOCO4 } from "./Bloco4";
import { BLOCO5 } from "./Bloco5";
import { BLOCO6 } from "./Bloco6";
import { BLOCO7 } from "./Bloco7";
import { BLOCO8 } from "./Bloco8";
import { CRISTAL_NATAL } from "./CristalNatal";
import { DIARIO_DE_BORDO } from "./DiarioDeBordo";
import { DOIS_DOSTOIEVSKIS } from "./DoisDostoievskis";
import { LEI_SUAVE } from "./LeiSuave";
import { OUTRO_VOCE } from "./OutroVoce";
import { QUAL_PEDRA } from "./QualPedra";

// Carrosséis autorais: cada um tem direção de arte própria (um arquivo por post).
// Composição "Post-<id>", painel de slides × 1080 por 1350; fatiar com
// python3 scripts/fatiar_carrossel.py --post <id>
export type Post = { id: string; slides: number; componente: React.FC; largura: number; altura: number };
export const POSTS: Post[] = [OUTRO_VOCE, DOIS_DOSTOIEVSKIS, CRISTAL_NATAL, DIARIO_DE_BORDO, QUAL_PEDRA, LEI_SUAVE, ...BLOCO1, ...BLOCO2, ...BLOCO3, ...BLOCO4, ...BLOCO5, ...BLOCO6, ...BLOCO7, ...BLOCO8];
