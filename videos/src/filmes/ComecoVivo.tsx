import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import type { Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp, livroPorNumero } from "../doc/tema";
import { NARRACOES } from "../narracao";
import reels from "../reels.json";
import { type Chave, PopUp, naCurva, rampa } from "./LivroVivo";
import { Ambiente, Livro, texturaCapa } from "./cena3d";
import { CENARIOS } from "./cenarios";
import {
  madeira,
  paginaLeitura,
  paginaTexto,
  recorteGravura,
  useImagens,
  type PalavraLida,
} from "./papel";

// "Começo do livro" em 3D: o livro se abre na mesa, o primeiro parágrafo da
// nossa tradução vai sendo impresso na página de pé enquanto é lido, e a
// gravura de cada frase se levanta da página de baixo. No fim o livro se
// fecha e fica de pé mostrando a capa. Dados: src/reels.json (batidas do tipo
// "leitura" com a gravura de cada uma) e src/narracao/<id>.json.

type Batida = {
  id: string;
  tipo: string;
  fala: string;
  gravura?: string;
  /** segunda gravura da mesma batida: troca no meio da fala (mudança visual a cada 2 a 3 s) */
  gravura2?: string;
  palavra?: string;
};
type Reel = {
  id: string;
  livro: string;
  roteiro: Batida[];
  /** regras do gancho (01/12/2026): livro já aberto e claro no quadro 0, frase inteira na página, sem selo nem vinheta */
  direto?: boolean;
};
const REELS =
  (reels as { reels?: Reel[] }).reels ?? (reels as unknown as Reel[]);
export const IDS_COMECO_VIVO = ["comeco-granit", "comeco-kalkstein", "comeco-duplo", "comeco-peregrino", "trecho-duplo", "trecho-peregrino", "granit-gancho-a", "granit-gancho-b", "peregrino-sinal-a", "peregrino-sinal-b"];

const plano = (id: string) => {
  const reel = REELS.find((x) => x.id === id) as Reel;
  const nar = NARRACOES[id] as Narracao;
  const direto = !!reel.direto;
  // no modo direto o quadro da chamada fica mais um segundo na tela e o vídeo acaba ali (sem vinheta)
  const fim = Math.round(nar.duracao * FPS) + (direto ? 40 : 16);
  const ini = (bid: string) =>
    (nar.batidas.find((b) => b.id === bid) as { inicio: number }).inicio;
  return {
    reel,
    nar,
    fim,
    direto,
    total: direto ? fim : fim + Math.round(VINHETA_CURTA_S * FPS),
    tLivro: ini("livro"),
    tChamada: ini("chamada"),
    leituras: reel.roteiro.filter(
      (b) => b.tipo === "leitura" || b.tipo === "gancho",
    ),
  };
};
export const quadrosComecoVivo = (id: string) => plano(id).total;

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const arq = (g: string) => [
  `ilustracoes/mascaras/${g}.webp`,
  `ilustracoes/silhuetas/${g}.webp`,
];

const Cena: React.FC<{
  t: number;
  id: string;
  imgs: Record<string, HTMLImageElement>;
}> = ({ t, id, imgs }) => {
  const { camera } = useThree();
  const { reel, nar, tLivro, leituras, direto } = plano(id);
  const livro = livroPorNumero(reel.livro);
  const tx = React.useMemo(
    () => ({
      mesa: madeira(),
      capa: texturaCapa(
        imgs[`capas/${(livro.capa as string).split("/").pop()}`],
      ),
      leitura: paginaLeitura(
        CENARIOS[id]?.cabeca ??
          (direto
            ? `${livro.titulo} · ${livro.autor}`
            : `Começo do livro · ${livro.titulo}`),
        `${id}-l`,
      ),
      baixo: paginaTexto({
        cabeca: livro.titulo,
        texto: leituras.map((b) => b.fala).join(" "),
        folio: "7",
        semente: `${id}-b`,
      }),
      gravuras: leituras.map((b) =>
        b.gravura
          ? recorteGravura(
              imgs[arq(b.gravura)[0]],
              imgs[arq(b.gravura)[1]],
            )
          : null,
      ),
      gravuras2: leituras.map((b) =>
        b.gravura2
          ? recorteGravura(
              imgs[arq(b.gravura2)[0]],
              imgs[arq(b.gravura2)[1]],
            )
          : null,
      ),
      cenario: CENARIOS[id]?.texturas() ?? {},
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [imgs, id],
  );

  // a página de pé: a frase do momento, palavra a palavra
  const k = Math.max(
    0,
    nar.batidas.findIndex((b, i) => t < (nar.batidas[i + 1]?.inicio ?? 1e9)),
  );
  const b = nar.batidas[k];
  // no gancho a frase inteira já está impressa no quadro 0 (é a capa do vídeo); a palavra dita só muda de cor
  const gancho = reel.roteiro[k]?.tipo === "gancho";
  if (b && b.id.startsWith("l")) {
    const palavras: PalavraLida[] = nar.palavras
      .slice(b.palavras[0], b.palavras[1])
      .map((w) => ({
        t: w.t,
        estado:
          t >= w.fim + 0.05
            ? "lida"
            : t >= w.inicio - 0.03
              ? "agora"
              : gancho
                ? "lida"
                : "depois",
      }));
    const prox = nar.batidas[k + 1]?.inicio ?? b.fim;
    tx.leitura.desenhar(
      palavras,
      Math.min(
        direto && k === 0 ? 1 : rampa(t, b.inicio - 0.05, b.inicio + 0.25),
        1 - rampa(t, prox - 0.22, prox - 0.04),
      ),
      gancho,
    );
  } else {
    tx.leitura.desenhar([], 0);
  }

  const tFecha = tLivro - 0.5;
  const CAM: Chave[] = [
    ...(direto
      ? ([
          // já no palco, perto da página, e avançando desde o quadro 0
          { t: 0, pos: [0.1, 0.5, 1.24], alvo: [0, 0.37, 0.1] },
          { t: tFecha * 0.5, pos: [-0.07, 0.46, 1.14], alvo: [0, 0.36, 0.1] },
          { t: tFecha, pos: [0.05, 0.5, 1.36], alvo: [0, 0.33, 0.1] },
        ] as Chave[])
      : ([
          { t: 0, pos: [0.3, 0.95, 1.75], alvo: [0, 0.2, 0.2] },
          { t: 2.2, pos: [0.05, 0.56, 1.5], alvo: [0, 0.33, 0.1] },
          { t: tFecha * 0.55, pos: [-0.07, 0.5, 1.4], alvo: [0, 0.33, 0.1] },
          { t: tFecha, pos: [0.06, 0.52, 1.5], alvo: [0, 0.32, 0.1] },
        ] as Chave[])),
    { t: tFecha + 2.0, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
    { t: tFecha + 12, pos: [0, 0.58, 1.92], alvo: [0, 0.5, 0.5] },
  ];
  const p = naCurva(CAM, t, "pos");
  const a = naCurva(CAM, t, "alvo");
  camera.position.set(
    p[0] + Math.sin(t * 0.5) * 0.006,
    p[1] + Math.sin(t * 0.7) * 0.004,
    p[2],
  );
  camera.lookAt(a[0], a[1], a[2]);

  const fecha = rampa(t, tFecha, tFecha + 1.0);
  const tampa =
    (direto ? -8 : interpolate(rampa(t, 0.1, 1.9, suave), [0, 1], [-90, -8])) +
    fecha * 98;
  const dePe = rampa(
    t,
    tFecha + 1.0,
    tFecha + 2.3,
    Easing.out(Easing.back(1.1)),
  );

  return (
    <>
      <Ambiente
        t={t}
        mesa={tx.mesa}
        fecho={dePe}
        noite={(CENARIOS[id]?.noite?.({ t, nar, tFecha }) ?? 0) * (1 - fecha)}
      />
      <Livro
        tampa={tampa}
        dePe={dePe}
        baixo={tx.baixo}
        fundo={tx.leitura.tex}
        capa={tx.capa}
        corCapa={CENARIOS[id]?.corCapa}
      >
        {CENARIOS[id]?.pecas({ t, nar, tFecha }, tx.cenario)}
        {leituras.map((bt, i) => {
          const ini = nar.batidas[i].inicio;
          const prox =
            i < leituras.length - 1 ? nar.batidas[i + 1].inicio : tFecha + 0.1;
          const u =
            rampa(
              t,
              direto ? (i ? ini - 0.05 : -2) : Math.max(1.0, ini + 0.15),
              direto ? (i ? ini + 0.4 : -1) : Math.max(1.0, ini + 0.15) + 1.0,
              Easing.out(Easing.back(1.4)),
            ) *
            (1 - rampa(t, prox - 0.25, prox + 0.3));
          const rec = tx.gravuras[i];
          if (!rec) {
            return null;
          }
          const h = Math.min(0.3, 0.36 / rec.aspecto);
          const rec2 = tx.gravuras2[i];
          if (!rec2) {
            return <PopUp key={bt.id} rec={rec} x={0} z={0.27} h={h} u={u} />;
          }
          // duas gravuras na mesma fala: a primeira desce e a segunda sobe no meio
          const meio = ini + (prox - ini) * 0.5;
          const troca = rampa(t, meio - 0.2, meio + 0.25);
          const h2 = Math.min(0.3, 0.36 / rec2.aspecto);
          return (
            <React.Fragment key={bt.id}>
              <PopUp rec={rec} x={0} z={0.27} h={h} u={u * (1 - troca)} />
              <PopUp
                rec={rec2}
                x={0}
                z={0.29}
                h={h2}
                u={
                  rampa(t, meio - 0.05, meio + 0.4, Easing.out(Easing.back(1.4))) *
                  (1 - rampa(t, prox - 0.25, prox + 0.3))
                }
              />
            </React.Fragment>
          );
        })}
      </Livro>
    </>
  );
};

export const ComecoVivo: React.FC<{ reel: string }> = ({ reel: id }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const { reel, nar, fim, total, tLivro, tChamada, leituras, direto } =
    plano(id);
  const livro = livroPorNumero(reel.livro);
  const imgs = useImagens([
    ...leituras.flatMap((b) => [
      ...(b.gravura ? arq(b.gravura) : []),
      ...(b.gravura2 ? arq(b.gravura2) : []),
    ]),
    `capas/${(livro.capa as string).split("/").pop()}`,
  ]);
  const palavra = reel.roteiro.find((b) => b.tipo === "chamada")?.palavra ?? "";
  const cta = interpolate(t, [tChamada - 0.1, tChamada + 0.5], [0, 1], {
    ...clamp,
    easing: suave,
  });
  return (
    <AbsoluteFill
      style={{ background: "#0B0806", fontVariantNumeric: "lining-nums" }}
    >
      {imgs ? (
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          camera={{ fov: 40, near: 0.05, far: 30 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: direto ? 1.75 : 1.32,
          }}
        >
          <Cena t={t} id={id} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      {/* título e tradutor, sobre o livro de pé */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 150,
          textAlign: "center",
          opacity: interpolate(
            t,
            [tLivro + 0.5, tLivro + 1.1, tChamada - 0.2, tChamada + 0.2],
            [0, 1, 1, 0],
            clamp,
          ),
        }}
      >
        <div
          style={{
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 124,
            lineHeight: 1,
            color: "#F4EBD7",
            textShadow: "0 6px 40px rgba(0,0,0,0.8)",
          }}
        >
          {livro.titulo}
        </div>
        <div
          style={{
            fontFamily: TEXTO,
            fontStyle: "italic",
            fontSize: 46,
            color: COR.douradoClaro,
            marginTop: 16,
            textShadow: "0 3px 20px rgba(0,0,0,0.9)",
          }}
        >
          {livro.autor} · tradução de {livro.tradutor}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 110,
          textAlign: "center",
          opacity: cta,
          transform: `translateY(${(1 - cta) * -50}px)`,
        }}
      >
        <div
          style={{
            fontFamily: TITULO,
            fontWeight: 600,
            fontSize: 60,
            letterSpacing: "0.22em",
            color: "#F4EBD7",
            textShadow: "0 3px 20px rgba(0,0,0,0.9)",
          }}
        >
          COMENTE
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 10,
            padding: "4px 50px 12px",
            background: COR.verde,
            borderRadius: 14,
            transform: `scale(${1 + 0.03 * Math.sin((t - tChamada) * 6)}) rotate(-2deg)`,
            boxShadow: `0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px ${COR.dourado}`,
          }}
        >
          <span
            style={{
              fontFamily: TITULO,
              fontWeight: 700,
              fontSize: palavra.length > 7 ? 132 : 160,
              lineHeight: 1,
              color: COR.douradoClaro,
              letterSpacing: "0.04em",
            }}
          >
            {palavra}
          </span>
        </div>
        <div
          style={{
            fontFamily: TEXTO,
            fontSize: 50,
            color: "#F4EBD7",
            marginTop: 34,
            opacity: interpolate(
              t,
              [tChamada + 0.9, tChamada + 1.4],
              [0, 1],
              clamp,
            ),
            textShadow: "0 3px 20px rgba(0,0,0,0.9)",
          }}
        >
          e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> ·
          nº {livro.numero} na bio
        </div>
      </div>

      {direto || f >= fim - 6 || t > tChamada - 0.3 ? null : (
        <>
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 96,
              fontFamily: TITULO,
              fontWeight: 600,
              fontSize: 24,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: COR.dourado,
              opacity: 0.85,
            }}
          >
            O Escaravelho · nº {livro.numero}
          </div>
        </>
      )}
      {direto || f >= fim - 6 ? null : (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            height: 5,
            width: `${(f / total) * 100}%`,
            background: COR.dourado,
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))",
          pointerEvents: "none",
        }}
      />
      <Grao intensidade={0.06} />
      {direto ? null : (
        <Sequence from={fim - 6}>
          <VinhetaCurta />
        </Sequence>
      )}

      <Trilha
        arquivo={(reel as { trilha?: string }).trilha ?? "audio/musica/goldberg-aria.mp3"}
        falas={[{ inicio: 0, fim: Math.round(nar.duracao * FPS) }]}
        volume={0.5}
        sobVoz={0.28}
      />
      <Som arquivo={nar.arquivo} em={0} />
      {direto ? null : (
        <Som arquivo="audio/sfx/papel/bookOpen.ogg" em={2} volume={0.45} />
      )}
      {leituras.slice(1).map((b, i) => (
        <Som
          key={b.id}
          arquivo={SFX.pagina}
          em={(nar.batidas[i + 1].inicio + 0.1) * FPS}
          volume={0.22}
        />
      ))}
      <Som
        arquivo="audio/sfx/papel/bookClose.ogg"
        em={(tLivro + 0.2) * FPS}
        volume={0.55}
      />
      <Som arquivo={SFX.livro} em={(tLivro + 1.6) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
