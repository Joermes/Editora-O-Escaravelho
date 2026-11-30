import type React from "react";
import type { PropsCena } from "./Documentario";
import { CENAS_DICKENS_LISTA } from "./cenasDickens";

// Cenas do episódio 2 (doc-dickens), pelo `tipo` de cada batida em documentarios.json.
export const CENAS_DICKENS: Record<string, React.FC<PropsCena>> = CENAS_DICKENS_LISTA;
