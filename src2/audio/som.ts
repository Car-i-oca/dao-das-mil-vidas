/**
 * Áudio do Murim Quest 2.0, todo sintetizado na hora com Web Audio (sem arquivos de terceiros):
 * trilha generativa por região (cítara dedilhada, flauta, bordão, tambores) e efeitos sonoros.
 */
export type Tema = 'titulo' | 'baixio' | 'yeonseong' | 'ohak' | 'lamparina' | 'bambuzal' | 'estepe' | 'margens' | 'cais' | 'seoha' | 'cheolsan' | 'agulhas' | 'combate' | 'silencio';
export type Efeito = 'clique' | 'golpe' | 'pesado' | 'defesa' | 'esquiva' | 'foco' | 'evento' | 'rompimento' | 'falha' | 'vitoria' | 'derrota' | 'passo';

interface Clima {
  /** Notas da escala em semitons a partir da tônica. */
  escala: number[];
  tonica: number;
  bpm: number;
  voz: 'citara' | 'flauta';
  tambor: number; // 0 = sem, 1 = leve, 2 = forte
  bordao: number;
  densidade: number; // chance de tocar nota em cada tempo
}

const PENTA = [0, 2, 4, 7, 9];
const MENOR = [0, 3, 5, 7, 10];
const CLIMAS: Record<Exclude<Tema, 'silencio'>, Clima> = {
  titulo: { escala: PENTA, tonica: 57, bpm: 62, voz: 'citara', tambor: 0, bordao: 0.5, densidade: 0.45 },
  baixio: { escala: PENTA, tonica: 60, bpm: 72, voz: 'citara', tambor: 0, bordao: 0.3, densidade: 0.5 },
  yeonseong: { escala: PENTA, tonica: 62, bpm: 92, voz: 'citara', tambor: 1, bordao: 0.2, densidade: 0.6 },
  ohak: { escala: PENTA, tonica: 55, bpm: 60, voz: 'flauta', tambor: 0, bordao: 0.5, densidade: 0.35 },
  lamparina: { escala: [0, 2, 5, 7, 9], tonica: 64, bpm: 50, voz: 'flauta', tambor: 0, bordao: 0.6, densidade: 0.25 },
  bambuzal: { escala: MENOR, tonica: 57, bpm: 66, voz: 'citara', tambor: 0, bordao: 0.6, densidade: 0.35 },
  estepe: { escala: [0, 3, 5, 7, 10], tonica: 52, bpm: 100, voz: 'flauta', tambor: 2, bordao: 0.4, densidade: 0.45 },
  margens: { escala: [0, 1, 5, 7, 8], tonica: 50, bpm: 58, voz: 'citara', tambor: 1, bordao: 0.8, densidade: 0.3 },
  cais: { escala: PENTA, tonica: 59, bpm: 84, voz: 'citara', tambor: 1, bordao: 0.3, densidade: 0.5 },
  seoha: { escala: [0, 1, 5, 7, 10], tonica: 53, bpm: 54, voz: 'flauta', tambor: 0, bordao: 0.7, densidade: 0.25 },
  cheolsan: { escala: MENOR, tonica: 48, bpm: 88, voz: 'citara', tambor: 2, bordao: 0.6, densidade: 0.4 },
  agulhas: { escala: [0, 2, 4, 7, 11], tonica: 67, bpm: 56, voz: 'flauta', tambor: 0, bordao: 0.4, densidade: 0.3 },
  combate: { escala: MENOR, tonica: 52, bpm: 132, voz: 'citara', tambor: 2, bordao: 0.5, densidade: 0.7 },
};

const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

class Som {
  private ctx: AudioContext | null = null;
  private mestre!: GainNode;
  private busMusica!: GainNode;
  private busEfeitos!: GainNode;
  private ruido!: AudioBuffer;
  private tema: Tema = 'silencio';
  private proximo = 0;
  private passo = 0;
  private nota = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private bordao: { osc: OscillatorNode; ganho: GainNode } | null = null;
  musicaLigada = true;
  efeitosLigados = true;

  /** Precisa ser chamado num toque do jogador (regra dos navegadores). */
  iniciar(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    this.mestre = this.ctx.createGain();
    this.mestre.gain.value = 0.7;
    this.mestre.connect(this.ctx.destination);
    this.busMusica = this.ctx.createGain();
    this.busMusica.gain.value = this.musicaLigada ? 0.35 : 0;
    this.busMusica.connect(this.mestre);
    this.busEfeitos = this.ctx.createGain();
    this.busEfeitos.gain.value = this.efeitosLigados ? 0.8 : 0;
    this.busEfeitos.connect(this.mestre);
    this.ruido = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume();
    });
    const tema = this.tema;
    this.tema = 'silencio';
    this.musica(tema);
  }

  configurar(musica: boolean, efeitos: boolean): void {
    this.musicaLigada = musica;
    this.efeitosLigados = efeitos;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.busMusica.gain.setTargetAtTime(musica ? 0.35 : 0, t, 0.2);
    this.busEfeitos.gain.setTargetAtTime(efeitos ? 0.8 : 0, t, 0.05);
  }

  musica(tema: Tema): void {
    if (tema === this.tema) return;
    this.tema = tema;
    if (!this.ctx) return;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const t = this.ctx.currentTime;
    if (this.bordao) {
      this.bordao.ganho.gain.setTargetAtTime(0, t, 0.4);
      this.bordao.osc.stop(t + 2);
      this.bordao = null;
    }
    if (tema === 'silencio') return;
    const clima = CLIMAS[tema];
    if (clima.bordao > 0) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq(clima.tonica - 24);
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.15;
      const prof = this.ctx.createGain();
      prof.gain.value = 0.04 * clima.bordao;
      lfo.connect(prof);
      const ganho = this.ctx.createGain();
      ganho.gain.value = 0;
      ganho.gain.setTargetAtTime(0.12 * clima.bordao, t, 1.5);
      prof.connect(ganho.gain);
      osc.connect(ganho).connect(this.busMusica);
      osc.start();
      lfo.start();
      this.bordao = { osc, ganho };
    }
    this.proximo = t + 0.2;
    this.passo = 0;
    this.nota = 2;
    // Agendador com antecedência: robusto mesmo com o timer do navegador impreciso.
    this.timer = setInterval(() => this.agendar(clima), 60);
  }

  private agendar(c: Clima): void {
    if (!this.ctx) return;
    const tempo = 60 / c.bpm / 2; // colcheias
    while (this.proximo < this.ctx.currentTime + 0.25) {
      const t = this.proximo;
      if (c.tambor && this.passo % 4 === 0) this.tambor(t, this.passo % 16 === 0 ? 1 : 0.6, c.tambor);
      if (c.tambor === 2 && this.passo % 4 === 3 && Math.random() < 0.5) this.tambor(t, 0.35, 1);
      if (Math.random() < c.densidade && (this.passo % 2 === 0 || Math.random() < 0.3)) {
        this.nota = Math.max(0, Math.min(9, this.nota + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const oit = Math.floor(this.nota / c.escala.length);
        const midi = c.tonica + c.escala[this.nota % c.escala.length] + oit * 12;
        if (c.voz === 'citara') this.citara(t, freq(midi), 0.18);
        else this.flauta(t, freq(midi), tempo * (Math.random() < 0.3 ? 4 : 2), 0.09);
      }
      this.proximo += tempo;
      this.passo += 1;
    }
  }

  private citara(t: number, f: number, vol: number, bus = this.busMusica): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = f;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(f * 6, t);
    filtro.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    osc.connect(filtro).connect(g).connect(bus);
    osc.start(t);
    osc.stop(t + 1.5);
  }

  private flauta(t: number, f: number, dur: number, vol: number): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const vib = ctx.createOscillator();
    vib.frequency.value = 5;
    const vg = ctx.createGain();
    vg.gain.value = f * 0.008;
    vib.connect(vg).connect(osc.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.08);
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.busMusica);
    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  }

  private tambor(t: number, vol: number, peso: number, bus = this.busMusica): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(peso > 1 ? 110 : 160, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.5 * vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    osc.connect(g).connect(bus);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  private estalo(t: number, vol: number, corte: number, dur: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.ruido;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = corte;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.busEfeitos);
    src.start(t, Math.random() * 0.5, dur + 0.05);
  }

  private tom(t: number, f1: number, f2: number, dur: number, vol: number, tipo: OscillatorType = 'sine'): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = tipo;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.busEfeitos);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  efeito(nome: Efeito): void {
    if (!this.ctx || !this.efeitosLigados) return;
    const t = this.ctx.currentTime + 0.01;
    switch (nome) {
      case 'clique': this.tom(t, 1200, 900, 0.05, 0.08, 'triangle'); break;
      case 'passo': this.estalo(t, 0.15, 400, 0.08); break;
      case 'golpe': this.estalo(t, 0.5, 1800, 0.12); this.tambor(t, 0.6, 1, this.busEfeitos); break;
      case 'pesado': this.estalo(t, 0.7, 900, 0.3); this.tambor(t, 1, 2, this.busEfeitos); this.tom(t, 300, 60, 0.5, 0.25, 'square'); break;
      case 'defesa': this.tom(t, 1600, 1500, 0.25, 0.12, 'square'); this.tom(t, 2130, 2000, 0.25, 0.08, 'square'); break;
      case 'esquiva': this.estalo(t, 0.25, 3000, 0.18); break;
      case 'foco': this.tom(t, 300, 900, 0.6, 0.1, 'sine'); break;
      case 'evento': this.tom(t, 98, 96, 3, 0.3, 'sine'); this.tom(t, 196, 190, 2, 0.12, 'sine'); this.tom(t, 294, 290, 1.5, 0.06, 'triangle'); break;
      case 'rompimento':
        this.tom(t, 110, 880, 2.8, 0.25, 'sawtooth');
        for (let i = 0; i < 8; i++) this.citara(t + 2.8 + i * 0.06, freq(72 + PENTA[i % 5] + Math.floor(i / 5) * 12), 0.15, this.busEfeitos);
        this.tambor(t + 2.9, 1, 2, this.busEfeitos);
        break;
      case 'falha': this.tom(t, 440, 55, 2.5, 0.25, 'sawtooth'); this.estalo(t + 2.6, 0.6, 600, 0.6); break;
      case 'vitoria': [0, 4, 7, 12].forEach((n, i) => this.citara(t + i * 0.12, freq(64 + n), 0.2, this.busEfeitos)); break;
      case 'derrota': [7, 3, 0, -5].forEach((n, i) => this.citara(t + i * 0.25, freq(57 + n), 0.18, this.busEfeitos)); break;
    }
  }
}

export const som = new Som();
