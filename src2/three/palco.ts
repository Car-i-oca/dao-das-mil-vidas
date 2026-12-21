import * as THREE from 'three';
import type { Regiao, RegiaoId } from '../data/regioes';
import type { TipoTecnica } from '../data/tecnicas';
import { criarCenario, tempoAgua } from './cenarios';
import { criarCeu, criarSombra } from './ceu';
import { Clima } from './clima';
import { comTinta, toon } from './materiais';
import { Particulas } from './particulas';
import { Ondas } from './ondas';
import { criarPersonagem, type Personagem } from './personagem';
import { aparenciaDaTrilha, type Aparencia, type Fase } from '../data/aparencia';

/**
 * Palco 3D: o mundo (terreno partido pela Fenda, cenário da região, o cultivador)
 * e a arena de combate, no mesmo renderizador. Estilo toon com contorno de tinta.
 */
export type Modo = 'titulo' | 'jogo' | 'cultivo' | 'arena';
export interface GolpeVisual {
  lado: 'jogador' | 'inimigo';
  tipo: TipoTecnica;
  acerto: boolean;
  dano: number;
}

export interface Palco {
  /** Cores e clima da região; a estação puxa as cores (outono mais quente, inverno com geada). */
  definirRegiao(r: Regiao, estacao?: string): void;
  definirModo(m: Modo): void;
  definirJogador(trilha: string, reino: number, cor: number, fase?: Fase): void;
  romper(sucesso: boolean, cor: number): void;
  /** Pequena encenação da ação da Jornada (treinar, meditar, andar). */
  encenar(acao: 'treinar' | 'meditar' | 'andar' | 'estudar'): void;
  /** Protótipo: deixa o personagem de pé, parado, para ser visto de corpo inteiro. */
  dePe(): void;
  depurar(): string;
  arenaIniciar(inimigo: Aparencia): void;
  arenaTurno(golpes: GolpeVisual[], cor: number): number;
  arenaFim(vencedor: 'jogador' | 'inimigo' | 'fuga'): void;
  arenaSair(): void;
  destruir(): void;
}

function ruido(x: number, z: number): number {
  return Math.sin(x * 0.35) * Math.cos(z * 0.27) + Math.sin(x * 0.11 + z * 0.19) * 1.6 + Math.sin(x * 1.3 + z * 0.7) * 0.25;
}

export function alturaTerreno(x: number, z: number): number {
  const dist = Math.abs(x + Math.sin(z * 0.3) * 1.5);
  let y = ruido(x, z) * 0.8 + Math.max(0, dist - 12) * 0.35;
  if (dist < 3) y = -8;
  else if (dist < 4.5) y -= 1.5;
  // Platô plano onde ficam o cultivador e a arena.
  const dx = x - 8, dz = z - 5;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (d < 6) y = y * Math.min(1, Math.max(0, (d - 4) / 2)) + 0.3 * (1 - Math.min(1, Math.max(0, (d - 4) / 2)));
  return y;
}

export function criarPalco(alvo: HTMLElement): Palco {
  const renderer = new THREE.WebGLRenderer({ antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  alvo.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const ceu = new THREE.Color(0xbcd3d6);
  cena.background = ceu;
  cena.fog = new THREE.Fog(0xa9c4c4, 20, 75);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  cena.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.4));
  const sol = new THREE.DirectionalLight(0xfff1dd, 2.2);
  sol.position.set(-12, 20, 8);
  cena.add(sol);
  // O sol do céu fica atrás das montanhas, do lado de onde a luz vem, para a câmera do título vê-lo.
  const ceuDegrade = criarCeu(new THREE.Vector3(-0.45, 0.22, -1));
  cena.add(ceuDegrade.grupo);
  const flash = new THREE.PointLight(0xffffff, 0, 14);
  flash.position.set(8, 3, 6);
  cena.add(flash);

  // Terreno
  const matTerra = toon(0x5d7a4a).clone();
  const geo = new THREE.PlaneGeometry(90, 90, 64, 64);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, alturaTerreno(pos.getX(i), pos.getZ(i)));
  const plano = geo.toNonIndexed();
  plano.computeVertexNormals();
  // Cada triângulo ganha um tom um pouco diferente (retalhos de capim), mais claro no alto e mais escuro na beira da Fenda.
  // É um multiplicador: a cor da região continua vindo do material.
  {
    const p = plano.attributes.position as THREE.BufferAttribute;
    const tons = new Float32Array(p.count * 3);
    for (let f = 0; f < p.count; f += 3) {
      const cx = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3;
      const cy = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3;
      const cz = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3;
      const h = Math.sin(cx * 12.9898 + cz * 78.233) * 43758.5453;
      const acaso = h - Math.floor(h);
      const k = Math.min(1.12, Math.max(0.72, 0.9 + acaso * 0.12 + Math.min(0.08, Math.max(-0.18, cy * 0.04))));
      for (let v = 0; v < 3; v++) tons.set([k, k * (0.98 + acaso * 0.04), k * 0.97], (f + v) * 3);
    }
    plano.setAttribute('color', new THREE.BufferAttribute(tons, 3));
    matTerra.vertexColors = true;
  }
  cena.add(new THREE.Mesh(plano, matTerra));

  // A Fenda
  const matFenda = new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.9 });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 90, 1, 40), matFenda);
  faixa.rotation.x = -Math.PI / 2;
  faixa.position.y = -6;
  const fp = faixa.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) fp.setX(i, fp.getX(i) - Math.sin(-fp.getY(i) * 0.3) * 1.5);
  cena.add(faixa);

  // Montanhas
  const matPedra = toon(0x6b6f78).clone();
  for (const [x, z, r, h] of [[-22, -34, 7, 16], [-12, -40, 9, 22], [4, -44, 8, 18], [18, -36, 10, 24], [30, -30, 6, 13], [-32, -26, 6, 12]]) {
    const m = comTinta(new THREE.ConeGeometry(r, h, 6, 1), matPedra, 1.03);
    m.position.set(x, h / 2 - 1, z);
    m.rotation.y = x;
    cena.add(m);
  }

  // Uma segunda fileira, mais longe, que a névoa quase apaga: dá profundidade ao horizonte.
  const matLonge = toon(0x8a93a0).clone();
  for (const [x, z, r, h] of [[-46, -58, 13, 26], [-24, -66, 15, 34], [0, -70, 12, 28], [24, -64, 16, 36], [48, -54, 12, 24], [-60, -40, 10, 20], [62, -38, 11, 22]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7, 1), matLonge);
    m.position.set(x, h / 2 - 2, z);
    m.rotation.y = x * 0.7;
    cena.add(m);
  }

  // Cenário da região
  let cenario: THREE.Group | null = null;
  let regiaoAtual: RegiaoId | null = null;
  let climaAtual = '';

  // Qi ambiente subindo da Fenda
  const N = window.innerWidth < 500 ? 260 : 480;
  const pts = new Float32Array(N * 3);
  const vel = new Float32Array(N);
  const reiniciar = (i: number, y?: number) => {
    const z = (Math.random() - 0.5) * 70;
    pts[i * 3] = -Math.sin(z * 0.3) * 1.5 + (Math.random() - 0.5) * 2;
    pts[i * 3 + 1] = y ?? -6;
    pts[i * 3 + 2] = z;
    vel[i] = 0.6 + Math.random() * 1.4;
  };
  for (let i = 0; i < N; i++) reiniciar(i, -6 + Math.random() * 14);
  const geoQi = new THREE.BufferGeometry();
  geoQi.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const matQi = new THREE.PointsMaterial({ color: 0x7fe0ff, size: 0.22, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  cena.add(new THREE.Points(geoQi, matQi));

  const fx = new Particulas(700);
  cena.add(fx.pontos);
  const ondas = new Ondas();
  cena.add(ondas.grupo);
  const clima = new Clima(window.innerWidth < 500 ? 110 : 170);
  cena.add(clima.pontos);

  // Personagens
  const LUGAR_J = new THREE.Vector3(6.6, 0, 5);
  const LUGAR_I = new THREE.Vector3(9.6, 0, 5);
  const LUGAR_MEDITA = new THREE.Vector3(5.6, 0, 6);
  let jogador: Personagem = criarPersonagem(aparenciaDaTrilha('andarilho'));
  let reinoJogador = 0;
  let corJogador = 0x9fe6a0;
  let inimigo: Personagem | null = null;
  // enquadramento da luta: feras grandes ficam mais longe e a câmera recua para caberem na tela
  let arenaX = 8.1;
  let arenaMeia = 2.1; // meia-largura que precisa caber na tela
  let arenaAlta = 2.6; // altura que precisa caber na tela
  // faixa visível da luta (entre o painel de cima e o de baixo), em fração da altura do canvas
  let banda = { centro: 0.5, alto: 1 };
  let leituraBanda = 0;
  let arenaExtra = 0;
  const colocarMeditando = () => {
    jogador.grupo.position.set(LUGAR_MEDITA.x, alturaTerreno(LUGAR_MEDITA.x, LUGAR_MEDITA.z), LUGAR_MEDITA.z);
    jogador.grupo.rotation.y = -Math.PI / 2;
    jogador.fazer('meditar');
  };
  cena.add(jogador.grupo);
  colocarMeditando();
  // Círculo de Qi no chão durante a meditação: cresce com o reino e respira devagar.
  const matCirculo = new THREE.MeshBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const circulo = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), matCirculo);
  circulo.rotation.x = -Math.PI / 2;
  circulo.renderOrder = 2;
  cena.add(circulo);
  // Esteira de palha onde se medita: borda escura e miolo claro, com contorno de tinta.
  const esteira = new THREE.Group();
  const borda = comTinta(new THREE.CylinderGeometry(0.85, 0.88, 0.05, 24), toon(0x7a5a32), 1.04);
  const miolo = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 24), toon(0xb8955a));
  miolo.position.y = 0.01;
  esteira.add(borda, miolo);
  cena.add(esteira);
  const sombraJ = criarSombra();
  const sombraI = criarSombra();
  sombraI.visible = false;
  cena.add(sombraJ, sombraI);
  const assentar = (sombra: THREE.Mesh, p: Personagem) => {
    const g = p.grupo.position;
    sombra.position.set(g.x, alturaTerreno(g.x, g.z) + 0.04, g.z);
    const r = Math.max(0.9, p.raio * 1.5);
    const alto = Math.max(0, g.y - alturaTerreno(g.x, g.z));
    sombra.scale.setScalar(r / (1 + alto * 0.4));
  };

  const alvoCores = { ceu: new THREE.Color(0xbcd3d6), nevoa: new THREE.Color(0xa9c4c4), terra: new THREE.Color(0x5d7a4a), fenda: new THREE.Color(0x7fe0ff) };
  let modo: Modo = 'titulo';
  const camPos = new THREE.Vector3(14, 6, 18);
  const camAlvo = new THREE.Vector3(1, 0.6, 2);
  const olhar = new THREE.Vector3().copy(camAlvo);
  let tremor = 0;
  let rompendo = 0;
  let frente = 0;
  let corRompe = 0xffffff;
  let falhaRompe = false;
  const fila: { em: number; f: () => void }[] = [];

  const ajustar = () => {
    const w = alvo.clientWidth || window.innerWidth;
    const h = alvo.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fovBase = w < h ? 62 : 48;
    camera.fov = fovBase;
    camera.updateProjectionMatrix();
  };
  let fovBase = 62;
  let soco = 0;
  let pausaImpacto = 0;
  ajustar();
  window.addEventListener('resize', ajustar);

  // Janela do personagem: nas telas do jogo e nas cenas, o 3D fica num quadro fixo (.janela-3d) e o
  // canvas passa a ocupar só esse quadro, sem texto por cima. Sem janela (título, luta, rompimento),
  // volta à tela inteira.
  let janela = false;
  let saltar = false; // ao entrar ou sair da janela, a câmera vai direto ao lugar novo, sem varrer a cena
  const quadroJanela = { top: -1, left: -1, w: -1, h: -1 };
  const encaixarJanela = () => {
    const j = document.querySelector<HTMLElement>('.janela-3d');
    if (janela !== !!j) saltar = true;
    janela = !!j;
    const r = j?.getBoundingClientRect();
    const top = Math.round(r?.top ?? 0), left = Math.round(r?.left ?? 0), w = Math.round(r?.width ?? 0), h = Math.round(r?.height ?? 0);
    if (top === quadroJanela.top && left === quadroJanela.left && w === quadroJanela.w && h === quadroJanela.h) return;
    Object.assign(quadroJanela, { top, left, w, h });
    if (j && w > 0 && h > 0) {
      Object.assign(alvo.style, { inset: 'auto', top: `${top}px`, left: `${left}px`, width: `${w}px`, height: `${h}px` });
      alvo.classList.add('na-janela');
    } else {
      Object.assign(alvo.style, { inset: '', top: '', left: '', width: '', height: '' });
      alvo.classList.remove('na-janela');
    }
    ajustar();
  };

  const relogio = new THREE.Clock();
  let t = 0;
  let auraT = 0;
  const peitoMundo = (p: Personagem) => p.peito.getWorldPosition(new THREE.Vector3());

  // Qualidade adaptativa: se o celular não aguenta ~40 fps, baixa a resolução e corta partículas.
  let qualidade = 2;
  let somaDt = 0;
  let quadros = 0;
  const medir = (dtReal: number) => {
    somaDt += dtReal;
    quadros += 1;
    if (somaDt < 2) return;
    const fps = quadros / somaDt;
    somaDt = 0;
    quadros = 0;
    if (fps < 38 && qualidade > 0) {
      qualidade -= 1;
      if (qualidade === 1) renderer.setPixelRatio(1);
      else {
        renderer.setPixelRatio(0.75);
        geoQi.setDrawRange(0, Math.floor(N / 2));
        clima.economizar();
      }
      ajustar();
    }
  };

  const quadro = () => {
    encaixarJanela();
    const dtReal = relogio.getDelta();
    let dt = Math.min(dtReal, 0.05);
    // Parada de impacto: um golpe pesado congela a cena por um instante.
    if (pausaImpacto > 0) {
      pausaImpacto -= dt;
      dt *= 0.08;
    }
    medir(dtReal);
    t += dt;
    for (let i = fila.length - 1; i >= 0; i--) {
      if (t >= fila[i].em) {
        const f = fila[i].f;
        fila.splice(i, 1);
        f();
      }
    }
    for (let i = 0; i < N; i++) {
      pts[i * 3 + 1] += vel[i] * dt;
      pts[i * 3] += Math.sin(t + i) * dt * 0.3;
      if (pts[i * 3 + 1] > 9) reiniciar(i);
    }
    geoQi.attributes.position.needsUpdate = true;
    const k = Math.min(1, dt * 2);
    ceu.lerp(alvoCores.ceu, k);
    (cena.fog as THREE.Fog).color.lerp(alvoCores.nevoa, k);
    matTerra.color.lerp(alvoCores.terra, k);
    matFenda.color.lerp(alvoCores.fenda, k);
    matQi.color.lerp(alvoCores.fenda, k);
    matFenda.opacity = 0.75 + Math.sin(t * 2.2) * 0.15;

    jogador.atualizar(dt);
    inimigo?.atualizar(dt);
    assentar(sombraJ, jogador);
    {
      const g = jogador.grupo.position;
      const mostra = modo !== 'arena' && reinoJogador > 0 && jogador.acao === 'meditar';
      const alvoOp = mostra ? 0.35 + Math.sin(t * 1.6) * 0.12 : 0;
      matCirculo.opacity += (alvoOp - matCirculo.opacity) * Math.min(1, dt * 3);
      matCirculo.color.setHex(corJogador);
      circulo.visible = matCirculo.opacity > 0.01;
      esteira.visible = modo !== 'arena' && jogador.acao === 'meditar';
      esteira.position.set(g.x, alturaTerreno(g.x, g.z) + 0.025, g.z);
      circulo.position.set(g.x, alturaTerreno(g.x, g.z) + 0.06, g.z);
      circulo.scale.setScalar(0.9 + reinoJogador * 0.22 + Math.sin(t * 1.6) * 0.05);
      circulo.rotation.z += dt * 0.3;
    }
    if (inimigo) assentar(sombraI, inimigo);
    sombraI.visible = !!inimigo;
    auraT += dt;
    if (auraT > 0.18) {
      auraT = 0;
      if (reinoJogador > 0) fx.aura(peitoMundo(jogador), corJogador, reinoJogador, 0.5);
    }
    if (frente > 0) frente -= dt;
    if (rompendo > 0) {
      rompendo -= dt;
      const p = jogador.grupo.position.clone();
      fx.espiralar(p, falhaRompe && rompendo < 1.5 ? 0xff3355 : corRompe, 6);
      flash.position.copy(p).add(new THREE.Vector3(0, 2, 0));
      flash.intensity = rompendo > 0.6 ? 4 + Math.sin(t * 20) * 2 : rompendo * 6; // mais fraca: de frente, a luz forte apagava o rosto
      if (rompendo <= 0) flash.intensity = 0;
    } else if (flash.intensity > 0) flash.intensity = Math.max(0, flash.intensity - dt * 30);
    fx.atualizar(dt);
    tempoAgua.value = t;
    ondas.atualizar(dt, camera);
    clima.atualizar(dt);

    // Câmera por modo
    if (modo !== 'arena' && camera.view?.enabled) camera.clearViewOffset();
    if (modo === 'jogo' && janela) {
      // Na janela, a câmera acompanha o personagem de perto e gira devagar em volta dele.
      const g = jogador.grupo.position;
      // de três quartos, pela frente do personagem, para ver o rosto
      const ang = jogador.grupo.rotation.y + 0.42 + Math.sin(t * 0.08) * 0.3;
      camPos.set(g.x + Math.sin(ang) * 4.4, g.y + 1.8, g.z + Math.cos(ang) * 4.4);
      camAlvo.set(g.x, g.y + 0.9, g.z);
    } else if (modo === 'titulo' || modo === 'jogo') {
      const raio = modo === 'titulo' ? 15 : 19;
      const alt = modo === 'titulo' ? 6 : 9;
      const ang = 0.55 + Math.sin(t * 0.08) * 0.35;
      camPos.set(Math.sin(ang) * raio + 3, alt, Math.cos(ang) * raio + 6);
      camAlvo.set(1, 0.6, 2);
    } else if (modo === 'cultivo') {
      const g = jogador.grupo.position;
      if (frente > 0) {
        // No rompimento a câmera gira para a frente de quem medita e se afasta: rosto, coluna de luz e céu no mesmo quadro.
        const ang = -1.15 + Math.sin(t * 0.4) * 0.08;
        camPos.set(g.x + Math.sin(ang) * 6.2, g.y + 2.2, g.z + Math.cos(ang) * 6.2);
        camAlvo.set(g.x, g.y + 1.9, g.z);
      } else {
        const ang = janela ? jogador.grupo.rotation.y + 0.42 + Math.sin(t * 0.15) * 0.2 : 0.9 + Math.sin(t * 0.15) * 0.25;
        const d = janela ? 3.6 : 5;
        camPos.set(g.x + Math.sin(ang) * d, g.y + (janela ? 1.7 : 2.4), g.z + Math.cos(ang) * d);
        camAlvo.set(g.x, g.y + (janela ? (jogador.acao === 'meditar' ? 0.8 : 1.05) : 1), g.z);
      }
    } else {
      const y = alturaTerreno(8, 5);
      leituraBanda -= dt;
      if (leituraBanda <= 0) {
        leituraBanda = 0.3;
        const topo = document.querySelector('.luta-topo')?.getBoundingClientRect();
        const baseL = document.querySelector('.luta-base')?.getBoundingClientRect();
        const c = alvo.getBoundingClientRect();
        if (topo && baseL && c.height > 0) {
          const t0 = Math.max(0, topo.bottom - c.top);
          const b0 = Math.min(c.height, baseL.top - c.top);
          banda = { centro: (t0 + b0) / 2 / c.height, alto: Math.max(0.15, (b0 - t0) / c.height) };
        }
      }
      const tg = Math.tan((camera.fov * Math.PI) / 360);
      const minimo = camera.aspect < 0.7 ? 8.2 : 6;
      const cabe = Math.max(arenaMeia / (tg * camera.aspect), arenaAlta / 2 / (tg * banda.alto));
      const longe = Math.max(minimo, cabe);
      // desloca a projeção para o centro da faixa visível (os painéis cobrem o resto do canvas)
      const hh = alvo.clientHeight || window.innerHeight;
      const ww = alvo.clientWidth || window.innerWidth;
      camera.setViewOffset(ww, hh, 0, (0.5 - banda.centro) * hh, ww, hh);
      camPos.set(arenaX, y + 2.1 + (longe - minimo) * 0.22, 5 + longe);
      camAlvo.set(arenaX, y + 1.1 + arenaExtra * 0.35, 5);
    }
    if (saltar) {
      saltar = false;
      camera.position.copy(camPos);
      olhar.copy(camAlvo);
    }
    camera.position.lerp(camPos, Math.min(1, dt * 2.5));
    olhar.lerp(camAlvo, Math.min(1, dt * 3));
    if (tremor > 0) {
      tremor -= dt;
      camera.position.x += (Math.random() - 0.5) * tremor * 0.6;
      camera.position.y += (Math.random() - 0.5) * tremor * 0.6;
    }
    camera.lookAt(olhar);
    if (soco > 0 || camera.fov !== fovBase) {
      soco = Math.max(0, soco - dtReal * 3);
      camera.fov = fovBase - soco * 7;
      camera.updateProjectionMatrix();
    }
    ceuDegrade.atualizar(dt, camera, (cena.fog as THREE.Fog).color);
    renderer.render(cena, camera);
  };
  renderer.setAnimationLoop(quadro);
  const visibilidade = () => renderer.setAnimationLoop(document.hidden ? null : quadro);
  document.addEventListener('visibilitychange', visibilidade);

  const daqui = (seg: number, f: () => void) => fila.push({ em: t + seg, f });

  return {
    definirRegiao(r, estacao) {
      alvoCores.ceu.setHex(r.cores.ceu);
      alvoCores.nevoa.setHex(r.cores.nevoa);
      alvoCores.terra.setHex(r.id === 'lamparina' ? 0xdfe6ea : r.cores.terra);
      alvoCores.fenda.setHex(r.cores.fenda);
      const puxa = (c: THREE.Color, hex: number, k: number) => c.lerp(new THREE.Color(hex), k);
      if (estacao === 'Inverno') {
        puxa(alvoCores.ceu, 0xdbe4ec, 0.35);
        puxa(alvoCores.nevoa, 0xd6dfe6, 0.35);
        puxa(alvoCores.terra, 0xd5dcdf, 0.3);
      } else if (estacao === 'Outono') {
        puxa(alvoCores.ceu, 0xe6c9a0, 0.18);
        puxa(alvoCores.nevoa, 0xd9b88f, 0.2);
        puxa(alvoCores.terra, 0x9a6a36, 0.35);
      } else if (estacao === 'Verão') {
        puxa(alvoCores.ceu, 0x9fd2ea, 0.18);
        puxa(alvoCores.terra, 0x4f8f3a, 0.2);
      }
      const chaveClima = `${r.id}:${estacao ?? ''}`;
      if (climaAtual !== chaveClima) {
        climaAtual = chaveClima;
        clima.definir(r.id, estacao);
      }
      if (regiaoAtual !== r.id) {
        regiaoAtual = r.id;
        if (cenario) cena.remove(cenario);
        cenario = criarCenario(r.id, alturaTerreno);
        cena.add(cenario);
      }
    },
    definirModo(m) {
      if (modo === 'arena' && m !== 'arena') this.arenaSair();
      modo = m;
    },
    definirJogador(trilha, reino, cor, fase = 'adulto') {
      reinoJogador = reino;
      corJogador = cor;
      const chave = `${trilha}:${fase}`;
      if ((jogador.grupo.userData.trilha as string) === chave) return;
      cena.remove(jogador.grupo);
      jogador = criarPersonagem(aparenciaDaTrilha(trilha, undefined, fase));
      jogador.grupo.userData.trilha = chave;
      cena.add(jogador.grupo);
      colocarMeditando();
    },
    romper(sucesso, cor) {
      modo = 'cultivo';
      colocarMeditando();
      jogador.fazer('rompimento');
      rompendo = 3.2;
      frente = 6.5; // a câmera fica de frente também enquanto o letreiro aparece
      corRompe = cor;
      falhaRompe = !sucesso;
      tremor = 1.2;
      daqui(3.0, () => {
        const p = peitoMundo(jogador);
        fx.estouro(p, sucesso ? cor : 0xff3355, 120, sucesso ? 7 : 3);
        const chao = jogador.grupo.position.clone().setY(jogador.grupo.position.y + 0.05);
        ondas.disparar(chao, sucesso ? cor : 0xff3355, sucesso ? 7 : 3, sucesso ? 1.1 : 0.7, true);
        if (sucesso) {
          ondas.disparar(p, 0xffffff, 3, 0.5);
          ondas.pilar(chao, cor);
        }
        tremor = sucesso ? 0.8 : 0.4;
        soco = sucesso ? 1 : 0.4;
        if (sucesso) pausaImpacto = 0.12;
        if (!sucesso) jogador.fazer('dano');
      });
    },
    dePe() {
      jogador.fazer('parado');
    },
    depurar() {
      const osso = jogador.grupo.getObjectByName('head');
      const caixa = new THREE.Box3().setFromObject(jogador.grupo, true);
      return JSON.stringify({ osso: osso ? [osso.type, osso.scale.toArray()] : null, corpo: caixa.getSize(new THREE.Vector3()).toArray() });
    },
    encenar(acao) {
      if (modo === 'arena') return;
      if (acao === 'treinar') {
        jogador.fazer('golpe');
        daqui(0.55, () => jogador.fazer('pesado'));
        daqui(1.4, () => jogador.fazer('golpe'));
        daqui(2, () => colocarMeditando());
      } else if (acao === 'meditar') {
        colocarMeditando();
        for (let i = 0; i < 6; i++) daqui(i * 0.2, () => fx.aura(peitoMundo(jogador), corJogador, 8, 0.7));
      } else if (acao === 'andar') {
        jogador.fazer('andar', 1.6);
        daqui(1.7, () => colocarMeditando());
      } else {
        jogador.fazer('foco');
      }
    },
    arenaIniciar(ap) {
      modo = 'arena';
      if (inimigo) cena.remove(inimigo.grupo);
      inimigo = criarPersonagem(ap);
      arenaExtra = Math.max(0, inimigo.raio - 1);
      const xI = LUGAR_I.x + arenaExtra * 1.1;
      arenaX = (LUGAR_J.x + xI) / 2;
      arenaMeia = (xI - LUGAR_J.x) / 2 + 1 + arenaExtra;
      arenaAlta = Math.max(2.6, inimigo.raio * 1.5 + 0.8);
      leituraBanda = 0;
      inimigo.grupo.position.set(xI, alturaTerreno(xI, LUGAR_I.z), LUGAR_I.z);
      inimigo.grupo.rotation.y = -Math.PI / 2;
      cena.add(inimigo.grupo);
      // o inimigo chega num redemoinho de poeira e um anel no chão
      const pe = inimigo.grupo.position.clone().setY(inimigo.grupo.position.y + 0.05);
      ondas.disparar(pe, 0xff6a4a, 2.4 + arenaExtra, 0.7, true);
      fx.estouro(pe.clone().setY(pe.y + 0.3), 0x8a7a5a, 30, 2.2);
      jogador.grupo.position.set(LUGAR_J.x, alturaTerreno(LUGAR_J.x, LUGAR_J.z), LUGAR_J.z);
      jogador.grupo.rotation.y = Math.PI / 2;
      jogador.fazer('parado');
    },
    arenaTurno(golpes, cor) {
      let atraso = 0;
      for (const g of golpes) {
        const atacante = g.lado === 'jogador' ? jogador : inimigo;
        const defensor = g.lado === 'jogador' ? inimigo : jogador;
        if (!atacante || !defensor) continue;
        const corGolpe = g.lado === 'jogador' ? cor : 0xff6a4a;
        daqui(atraso, () => {
          if (g.tipo === 'guarda') atacante.fazer('defesa');
          else if (g.tipo === 'esquiva') atacante.fazer('esquiva');
          else if (g.tipo === 'foco') {
            atacante.fazer('foco');
            for (let i = 0; i < 4; i++) daqui(i * 0.15, () => fx.aura(peitoMundo(atacante), corGolpe, 10, 0.6));
          } else {
            const pesado = g.tipo === 'finalizador' || g.tipo === 'quebra';
            atacante.fazer(pesado ? 'pesado' : 'golpe');
            if (pesado) fx.estouro(atacante.grupo.position.clone().setY(atacante.grupo.position.y + 0.15), 0x9a8a6a, 14, 1.4);
            daqui(pesado ? 0.45 : 0.25, () => {
              if (!g.acerto) {
                defensor.fazer('esquiva');
                return;
              }
              defensor.fazer('dano');
              fx.estouro(peitoMundo(defensor), corGolpe, pesado ? 70 : 35, pesado ? 6 : 4);
              if (pesado) ondas.disparar(peitoMundo(defensor), corGolpe, 2.4, 0.4);
              tremor = pesado ? 0.6 : 0.25;
              if (pesado) {
                pausaImpacto = 0.09;
                soco = 1;
              } else soco = Math.max(soco, 0.35);
              flash.position.copy(peitoMundo(defensor));
              flash.color.setHex(corGolpe);
              flash.intensity = pesado ? 10 : 5;
            });
          }
        });
        atraso += g.tipo === 'finalizador' || g.tipo === 'quebra' ? 1 : 0.75;
      }
      return atraso;
    },
    arenaFim(vencedor) {
      if (vencedor === 'jogador') {
        inimigo?.fazer('queda');
        // poeira onde o inimigo cai; a vitória sobe em brilho dourado
        daqui(0.35, () => {
          if (inimigo) fx.estouro(inimigo.grupo.position.clone().setY(inimigo.grupo.position.y + 0.2), 0x9a8a6a, 26, 2);
        });
        daqui(0.5, () => {
          jogador.fazer('vitoria');
          ondas.disparar(jogador.grupo.position.clone().setY(jogador.grupo.position.y + 0.05), 0xe8be5a, 3, 0.9, true);
          for (let i = 0; i < 5; i++) daqui(i * 0.18, () => fx.aura(peitoMundo(jogador), 0xe8be5a, 8, 0.6));
        });
      } else if (vencedor === 'inimigo') {
        jogador.fazer('queda');
        daqui(0.35, () => fx.estouro(jogador.grupo.position.clone().setY(jogador.grupo.position.y + 0.2), 0x9a8a6a, 26, 2));
      } else {
        jogador.fazer('andar', 1);
      }
    },
    arenaSair() {
      if (inimigo) cena.remove(inimigo.grupo);
      inimigo = null;
      colocarMeditando();
      if (modo === 'arena') modo = 'jogo';
    },
    destruir() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', ajustar);
      document.removeEventListener('visibilitychange', visibilidade);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
