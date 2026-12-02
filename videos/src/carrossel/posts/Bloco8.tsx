import React from "react";
import { AbsoluteFill } from "remotion";
import { A, CARMIM, COR, Foto, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// Bloco 8: "conversa com o leitor" (docs/PLANO_INSTAGRAM.md). Posts de
// interação, sem vender nada: o assunto é o leitor, o autor é o herói, e o
// fim é uma pergunta fácil. Nenhum link, nenhuma chamada de amostra, nenhuma
// capa nossa. Fatos: docs/fontes.md, seção "Conversa com o leitor".

const OURO_ESCURO = "#7A4E1C";

// ---------------------------------------------------------------- 1 · curso de fonética (nomes russos)
const N1 = 4;

/** Um nome dividido em sílabas, com a tônica em destaque e a etiqueta de cada parte embaixo. */
const NomeSilabado: React.FC<{ partes: { silabas: string[]; tonica: number; rotulo: string; nota?: string }[] }> = ({ partes }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
    {partes.map((p) => (
      <div key={p.rotulo}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, lineHeight: 1, color: TINTA, letterSpacing: "0.01em" }}>
          {p.silabas.map((s, i) => (
            <React.Fragment key={i}>
              {i ? <span style={{ color: "rgba(30,27,21,0.32)" }}>·</span> : null}
              <span style={i === p.tonica ? { color: CARMIM, textDecoration: "underline", textDecorationThickness: 4, textUnderlineOffset: 12 } : undefined}>{s}</span>
            </React.Fragment>
          ))}
        </div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: SEPIA, marginTop: 10 }}>
          {p.rotulo}
          {p.nota ? <span style={{ fontStyle: "normal", color: "#3A3226" }}> · {p.nota}</span> : null}
        </div>
      </div>
    ))}
  </div>
);

/** Cabeçalho de apostila: "Curso de fonética russa · lição X". */
const Apostila: React.FC<{ licao: string; titulo: string }> = ({ licao, titulo }) => (
  <div style={{ position: "absolute", left: M, right: M, top: 84 }}>
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px double ${TINTA}`, paddingBottom: 14 }}>
      <Rotulo cor={SEPIA} estilo={{ fontSize: 22 }}>Curso de fonética russa para leitores</Rotulo>
      <Rotulo cor={CARMIM} estilo={{ fontSize: 22 }}>{licao}</Rotulo>
    </div>
    <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 66, lineHeight: 1.05, color: TINTA, marginTop: 30 }}>{titulo}</div>
  </div>
);

export const CursoDeFonetica: React.FC = () => (
  <AbsoluteFill style={{ background: COR.verdeFundo }}>
    {/* 1 · o meme */}
    <Slide i={0}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 58%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }} />
      <div style={{ position: "absolute", left: M, right: M, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 74, lineHeight: 1.04, color: COR.papel }}>
        Quando você só queria ler um clássico russo, <i style={{ color: COR.dourado }}>mas precisa de um curso de fonética antes.</i>
      </div>
      {/* o próprio Dostoiévski, olhando para você do retrato */}
      <div style={{ position: "absolute", left: 270, top: 450, width: 540, height: 700, padding: 18, background: "linear-gradient(135deg, #E3C27E, #8A6426 45%, #F0D595 55%, #7A5620)", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: "rotate(-1.5deg)" }}>
        <div style={{ width: "100%", height: "100%", overflow: "hidden", boxShadow: "inset 0 0 18px rgba(0,0,0,0.5)" }}>
          <Foto autor="dostoievski" filtro="sepia(0.35) contrast(1.08)" posicao="50% 30%" />
        </div>
      </div>
      <div style={{ position: "absolute", left: 600, top: 1060, padding: "12px 26px", background: COR.papel, color: TINTA, fontFamily: TITULO, fontWeight: 700, fontSize: 40, transform: "rotate(4deg)", boxShadow: "0 12px 26px rgba(0,0,0,0.5)" }}>
        Go·li·<span style={{ color: CARMIM }}>ÁD</span>·kin. Repita.
      </div>
      <div style={{ position: "absolute", left: M, top: 1190, fontFamily: TEXTO, fontStyle: "italic", fontSize: 26, color: "rgba(239,230,210,0.7)" }}>Fiódor Dostoiévski aos 26 anos, por K. Trutóvski (1847)</div>
      <Marca n={1} total={N1} />
    </Slide>

    {/* 2 · lição 1: o nome inteiro */}
    <Slide i={1}>
      <Papel semente={131} />
      <Apostila licao="Lição 1" titulo="Um nome russo vem em três partes." />
      <div style={{ position: "absolute", left: M, right: M, top: 380 }}>
        <NomeSilabado
          partes={[
            { silabas: ["I", "á", "kov"], tonica: 1, rotulo: "o nome" },
            { silabas: ["Pe", "tró", "vitch"], tonica: 1, rotulo: "o patronímico", nota: "“filho de Piotr”: vem do nome do pai" },
            { silabas: ["Go", "li", "ád", "kin"], tonica: 2, rotulo: "o sobrenome" },
          ]}
        />
        <div style={{ fontFamily: TEXTO, fontSize: 34, lineHeight: 1.36, color: "#3A3226", marginTop: 44 }}>
          É o herói de <i>O Duplo</i>. O livro inteiro o chama de “Iákov Petróvitch” ou de “o senhor Goliádkin”. Nunca de Iákov sozinho.
        </div>
      </div>
      <Marca n={2} total={N1} claro />
    </Slide>

    {/* 3 · lição 2: a prova */}
    <Slide i={2}>
      <Papel semente={137} />
      <Apostila licao="Lição 2" titulo="Agora leia em voz alta, sem tropeçar." />
      <div style={{ position: "absolute", left: M, right: M, top: 380, display: "flex", flexDirection: "column", gap: 30 }}>
        {[
          ["Krestián Ivánovitch", "o médico, em O Duplo"],
          ["Antón Antónovitch Sietótchkin", "o chefe de seção, em O Duplo"],
          ["Iván Severiánitch, senhor Fliáguin", "o narrador de O Peregrino Encantado"],
          ["Rodión Románovitch Raskólnikov", "o de Crime e Castigo, para encerrar"],
        ].map(([nome, quem], k) => (
          <div key={nome} style={{ display: "flex", gap: 26, alignItems: "baseline" }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 58, color: CARMIM, width: 54 }}>{k + 1}</div>
            <div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, lineHeight: 1.04, color: TINTA }}>{nome}</div>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: SEPIA, marginTop: 4 }}>{quem}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 70, top: 1070, padding: "8px 26px", border: `5px double ${CARMIM}`, borderRadius: 10, color: CARMIM, fontFamily: TITULO, fontWeight: 700, fontSize: 46, letterSpacing: "0.08em", transform: "rotate(-7deg)", mixBlendMode: "multiply" }}>APROVADO?</div>
      <Marca n={3} total={N1} claro />
    </Slide>

    {/* 4 · lição 3: os apelidos, e a pergunta */}
    <Slide i={3}>
      <Papel semente={139} />
      <Apostila licao="Lição 3" titulo="E quando você decorou, aparece o apelido." />
      <div style={{ position: "absolute", left: M, right: M, top: 370, display: "flex", flexDirection: "column", gap: 26 }}>
        {[
          ["Piotr", "Petruchka", "o criado de Goliádkin"],
          ["Nikolai", "Kólka", "em O Peregrino Encantado"],
          ["Natália", "Natacha", "idem"],
        ].map(([nome, apelido, onde]) => (
          <div key={nome} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, color: TINTA, width: 260 }}>{nome}</div>
            <div style={{ fontFamily: TITULO, fontSize: 64, color: OURO_ESCURO }}>→</div>
            <div>
              <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 72, lineHeight: 1, color: CARMIM }}>{apelido}</div>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: SEPIA }}>{onde}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 930, padding: "34px 40px", background: TINTA, color: COR.papel, boxShadow: "0 18px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.24em", color: COR.dourado }}>PROVA FINAL</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 58, lineHeight: 1.08, marginTop: 10 }}>Qual nome russo você <i style={{ color: COR.dourado }}>nunca conseguiu pronunciar?</i></div>
      </div>
      <Marca n={4} total={N1} claro />
    </Slide>
    <Grao forca={0.08} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 2 · 5 coisas que você só entende depois de ler Dostoiévski
const COISAS = [
  ["Que uma pessoa pode ter nome, patronímico, sobrenome e três apelidos.", "E todos são a mesma pessoa."],
  ["Que dá para passar dez páginas dentro da cabeça de alguém decidindo uma coisa.", "E no fim ele não decide."],
  ["Que vergonha alheia também é literatura.", "Você fecha o livro com o rosto quente por um homem de 1846."],
  ["Que febre, dívida e Petersburgo são personagens.", "Às vezes os mais importantes."],
  ["Que você vai se reconhecer em alguém que não queria ser.", "E vai continuar lendo mesmo assim."],
];
const N2 = COISAS.length + 2;

export const CincoCoisasDostoievski: React.FC = () => (
  <AbsoluteFill style={{ background: COR.verdeFundo }}>
    <AbsoluteFill style={{ background: `linear-gradient(90deg, ${COR.verdeMedio} 0%, ${COR.verdeFundo} 30%, #06180F 70%, ${COR.verdeMedio} 100%)` }} />
    <Slide i={0}>
      <div style={{ position: "absolute", left: 0, top: 0, width: L, height: 760, overflow: "hidden" }}>
        <Foto autor="dostoievski" filtro="sepia(0.3) contrast(1.12) brightness(0.92)" posicao="50% 26%" />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(4,21,15,0) 45%, ${COR.verdeFundo} 100%)` }} />
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 720 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 230, lineHeight: 0.8, color: COR.dourado }}>5</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 82, lineHeight: 1.02, color: COR.papel, marginTop: 10 }}>
          coisas que você só entende <i style={{ color: COR.dourado }}>depois de ler Dostoiévski</i>
        </div>
      </div>
      <Marca n={1} total={N2} />
    </Slide>
    {COISAS.map(([frase, depois], k) => (
      <Slide key={k} i={k + 1}>
        <div style={{ position: "absolute", left: M - 10, top: 70, fontFamily: TITULO, fontWeight: 700, fontSize: 520, lineHeight: 0.8, color: "rgba(215,165,91,0.12)" }}>{k + 1}</div>
        <div style={{ position: "absolute", left: M, right: M, top: 470 }}>
          <div style={{ width: 120, height: 4, background: COR.dourado, marginBottom: 40 }} />
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 82, lineHeight: 1.06, color: COR.papel }}>{frase}</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, lineHeight: 1.3, color: COR.dourado, marginTop: 36 }}>{depois}</div>
        </div>
        <Marca n={k + 2} total={N2} />
      </Slide>
    ))}
    <Slide i={N2 - 1}>
      <div style={{ position: "absolute", left: M, right: M, top: 330, textAlign: "center" }}>
        <Rotulo>Agora é com você</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.02, color: COR.papel, marginTop: 40 }}>
          Qual livro dele <i style={{ color: COR.dourado }}>mais mexeu com você?</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 40, lineHeight: 1.4, color: "rgba(239,230,210,0.85)", marginTop: 50 }}>E qual dessas cinco você sentiu primeiro?</div>
      </div>
      <Marca n={N2} total={N2} />
    </Slide>
    <Grao forca={0.1} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 3 · por onde começar Stifter
const NIVEIS = [
  { n: "1", titulo: "Bergkristall", sub: "O Cristal de Rocha", para: "Para começar numa tarde.", texto: "Um conto de Natal curto: duas crianças atravessam a montanha na véspera, e a neve muda o caminho.", gravura: "Bergkristall_B03_irmaos_caminho" },
  { n: "2", titulo: "Granit e Kalkstein", sub: "O Granito · A Pedra Calcária", para: "Para conhecer o jeito dele.", texto: "Gente simples, paisagem enorme. Um avô que conta ao neto como foi a peste; um pároco pobre que guarda uma roupa de linho fino.", gravura: "Granit_G04_avo_menino" },
  { n: "3", titulo: "Turmalin", sub: "A Turmalina", para: "Para quem quer o lado escuro.", texto: "Ele mesmo avisa na primeira linha: o que se conta aqui é muito escuro.", gravura: "Turmalin_T02_retratos_escada" },
];
const N3 = NIVEIS.length + 3;

export const PorOndeComecarStifter: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={151} tom="#ECE1C8" />
    <Slide i={0}>
      <Gravura nome="Bergkristall_B01_montanha" cor={SEPIA} estilo={{ position: "absolute", left: 40, top: 640, width: 1000, height: 380, opacity: 0.85 }} />
      <div style={{ position: "absolute", left: M, right: M, top: 140 }}>
        <Rotulo cor={SEPIA}>Guia em quatro níveis</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 124, lineHeight: 0.96, color: TINTA, marginTop: 24 }}>
          Por onde começar <i style={{ color: OURO_ESCURO }}>Stifter</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 38, lineHeight: 1.36, color: "#3A3226", marginTop: 30 }}>Adalbert Stifter (1805–1868), austríaco, escritor e pintor. Pouco conhecido no Brasil, e um dos grandes da prosa em alemão.</div>
      </div>
      <Marca n={1} total={N3} claro />
    </Slide>
    {NIVEIS.map((v, k) => (
      <Slide key={v.n} i={k + 1}>
        <div style={{ position: "absolute", left: M, top: 90, display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.26em", color: SEPIA }}>NÍVEL</span>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 130, lineHeight: 0.8, color: CARMIM }}>{v.n}</span>
        </div>
        <Gravura nome={v.gravura} cor={TINTA} estilo={{ position: "absolute", left: 200, top: 250, width: 680, height: 520 }} />
        <div style={{ position: "absolute", left: M, right: M, top: 800 }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 36, color: OURO_ESCURO }}>{v.para}</div>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 86, lineHeight: 1, color: TINTA, marginTop: 6 }}>{v.titulo}</div>
          <div style={{ fontFamily: TITULO, fontWeight: 500, fontStyle: "italic", fontSize: 40, color: SEPIA, marginTop: 6 }}>{v.sub}</div>
          <div style={{ fontFamily: TEXTO, fontSize: 36, lineHeight: 1.36, color: "#3A3226", marginTop: 20 }}>{v.texto}</div>
        </div>
        <Marca n={k + 2} total={N3} claro />
      </Slide>
    ))}
    <Slide i={4}>
      <div style={{ position: "absolute", left: M, top: 90, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.26em", color: SEPIA }}>NÍVEL</span>
        <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 130, lineHeight: 0.8, color: CARMIM }}>4</span>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 300 }}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 36, color: OURO_ESCURO }}>Para quem já se apaixonou.</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 96, lineHeight: 1, color: TINTA, marginTop: 6 }}>Der Nachsommer</div>
        <div style={{ fontFamily: TITULO, fontWeight: 500, fontStyle: "italic", fontSize: 42, color: SEPIA, marginTop: 6 }}>O Verão Tardio · romance em três volumes, 1857</div>
      </div>
      {/* a citação de Nietzsche, como recorte colado na página */}
      <div style={{ position: "absolute", left: 100, right: 100, top: 640, padding: "44px 50px", background: "linear-gradient(175deg, #FBF6E7, #F1E7CF)", boxShadow: "0 16px 34px rgba(60,40,10,0.28)", transform: "rotate(-1.2deg)" }}>
        <div style={{ fontFamily: TITULO, fontSize: 120, lineHeight: 0.5, color: OURO_ESCURO, height: 50 }}>“</div>
        <div style={{ fontFamily: TITULO, fontWeight: 500, fontStyle: "italic", fontSize: 50, lineHeight: 1.18, color: TINTA }}>
          Um dos poucos livros da prosa alemã que merecem ser lidos e relidos.
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 30, color: SEPIA, marginTop: 24 }}>Friedrich Nietzsche, sobre o Nachsommer, em Humano, demasiado humano (1878)</div>
      </div>
      <Marca n={5} total={N3} claro />
    </Slide>
    <Slide i={5}>
      <Gravura nome="Kalkstein_K01_calcario" cor={SEPIA} estilo={{ position: "absolute", left: 240, top: 860, width: 600, height: 260, opacity: 0.8 }} />
      <div style={{ position: "absolute", left: M, right: M, top: 300, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.02, color: TINTA }}>
          Você já tinha ouvido falar <i style={{ color: OURO_ESCURO }}>de Stifter?</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 38, lineHeight: 1.4, color: "#3A3226", marginTop: 40 }}>Salve o guia para quando quiser começar.</div>
      </div>
      <Marca n={N3} total={N3} claro />
    </Slide>
    <Grao forca={0.08} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 4 · a pergunta: qual clássico você abandonou?
// texto da página: o começo de Granit, na tradução de Teodoro Schmidt (docs/textos_traducao_stifter.md)
const PAGINA = "Diante da casa onde nasci, a casa paterna, bem junto à porta de entrada, há uma pedra grande e octogonal, com a forma de um cubo bastante alongado. Suas faces laterais são talhadas de modo tosco, mas a face de cima ficou, de tanto se sentar nela, tão fina e lisa como se estivesse coberta pelo mais primoroso vidrado. A pedra é muito antiga, e ninguém se lembra de ter ouvido falar de uma época em que tenha sido colocada ali. Os anciãos mais antigos de nossa casa se sentaram nessa pedra, assim como aqueles que morreram ainda na tenra juventude e dormem, junto com todos os outros, no cemitério da igreja.";

export const ClassicoAbandonado: React.FC = () => (
  <AbsoluteFill style={{ background: "#2A2018" }}>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(94deg, #2E2319 0 6px, #34281C 6px 26px, #2A1F16 26px 30px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,220,160,0.22), rgba(0,0,0,0) 70%)" }} />
    {/* uma página de livro, com a ponta dobrada onde a leitura parou */}
    <div style={{ position: "absolute", left: 90, top: 90, width: 900, height: 1170, background: "linear-gradient(175deg, #FBF6E7, #EFE4C9)", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", clipPath: "polygon(0 0, 100% 0, 100% 84%, 85% 100%, 0 100%)" }}>
      {/* o texto da página, esmaecido: a leitura interrompida no meio de uma frase */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 560, height: 340, overflow: "hidden", fontFamily: TEXTO, fontSize: 31, lineHeight: 1.55, color: "rgba(43,38,30,0.3)", textAlign: "justify", hyphens: "auto", WebkitMaskImage: "linear-gradient(180deg, #000 70%, transparent)", maskImage: "linear-gradient(180deg, #000 70%, transparent)" }}>{PAGINA}</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 90 }}>
        <Rotulo cor={SEPIA}>Sem julgamento</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 96, lineHeight: 1.0, color: TINTA, marginTop: 24 }}>
          Qual clássico você abandonou <i style={{ color: OURO_ESCURO }}>e quer tentar de novo?</i>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 990, fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: "#3A3226" }}>
        Eu parei na página <span style={{ display: "inline-block", width: 120, borderBottom: `3px solid ${SEPIA}` }} /> de
        <span style={{ display: "inline-block", width: 260, borderBottom: `3px solid ${SEPIA}`, marginLeft: 12 }} />
      </div>
    </div>
    {/* a ponta dobrada */}
    <div style={{ position: "absolute", left: 90 + 765, top: 90 + 983, width: 135, height: 187, background: "linear-gradient(135deg, #CDBE98 0%, #E6D9B8 60%, #F3EAD2 100%)", clipPath: "polygon(0 0, 100% 0, 0 100%)", filter: "drop-shadow(-4px 4px 8px rgba(0,0,0,0.3))" }} />
    {/* um raminho prensado, marcando a página */}
    <Gravura nome="Granit_G05_ramo_resina" cor="#5B4630" estilo={{ position: "absolute", left: 640, top: 690, width: 380, height: 280, transform: "rotate(22deg)", opacity: 0.85 }} />
    <Marca n={1} total={1} dica="" />
    <Grao forca={0.1} />
  </AbsoluteFill>
);

export const BLOCO8 = [
  { id: "curso-de-fonetica", slides: N1, componente: CursoDeFonetica, largura: L, altura: A },
  { id: "cinco-coisas-dostoievski", slides: N2, componente: CincoCoisasDostoievski, largura: L, altura: A },
  { id: "por-onde-comecar-stifter", slides: N3, componente: PorOndeComecarStifter, largura: L, altura: A },
  { id: "classico-abandonado", slides: 1, componente: ClassicoAbandonado, largura: L, altura: A },
];
