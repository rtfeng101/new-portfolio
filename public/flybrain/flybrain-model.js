// The connectome-wired network, running in the browser. A port of FlyBrainNet's forward
// pass (flybrain2048/model.py) over the sparse weights that `python -m flybrain2048
// export` writes to model.bin / model.json.
//
// Each recurrent step, for every neuron i:
//   h_i <- h_i + (dt / tau_i) * (-h_i + sum_j W_ij r_j + I_i + b_i)
//   r_i  = relu(tanh(h_i))
// where W only has the connectome's ~586K real connections.

const TYPED = { float32: Float32Array, int32: Int32Array, uint16: Uint16Array, uint8: Uint8Array };

export const KIND = { hidden: 0, input: 1, output: 2, dopamine: 3 };

async function fetchBytes(url, expected, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  if (!res.body || !onProgress) return res.arrayBuffer();
  const total = Number(res.headers.get("content-length")) || expected;
  const out = new Uint8Array(expected);
  const reader = res.body.getReader();
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    out.set(value, got);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  if (got !== expected) throw new Error(`${url}: expected ${expected} bytes, got ${got}`);
  return out.buffer;
}

/** Loads model.json and model.bin from `base` (a folder URL ending in "/"). */
export async function loadFlyBrain(base = "./", onProgress) {
  const res = await fetch(base + "model.json");
  if (!res.ok) throw new Error(`${base}model.json: HTTP ${res.status}`);
  const meta = await res.json();
  const buf = await fetchBytes(base + "model.bin", meta.bin_bytes, onProgress);
  return new FlyBrain(meta, buf);
}

export class FlyBrain {
  constructor(meta, buf) {
    this.meta = meta;
    const a = {};
    for (const [name, v] of Object.entries(meta.arrays)) {
      a[name] = new TYPED[v.dtype](buf, v.offset, v.length);
    }
    this.a = a;
    this.n = meta.neurons;
    this.steps = meta.steps;
    this.levels = meta.obs_levels;
    this.obsDim = meta.arrays.sensory_w.shape[1];
    this.nOut = a.output_idx.length;
    this.hasCritic = !!a.critic_w;
    this.kind = a.kind;
    this.visible = a.visible;
    this.xyz = a.xyz; // (N, 3) cell bodies, 0..65535 along each axis of the frame box
    this.cloud = a.cloud || null; // (K, 3) branch points for the 3D view, same units
    this.types = meta.types;
    this._h = new Float32Array(this.n);
    this._r = new Float32Array(this.n);
    this._I = new Float32Array(this.n);
  }

  _sensory(board) {
    const { input_idx, sensory_w, sensory_b } = this.a;
    const I = this._I;
    I.fill(0);
    // The board is one-hot (cell, log2 tile), so the input layer is a sum of 16 columns.
    const cols = board.map((v, cell) => cell * this.levels + (v > 0 ? Math.min(31 - Math.clz32(v), this.levels - 1) : 0));
    for (let j = 0; j < input_idx.length; j++) {
      let s = sensory_b[j];
      const row = j * this.obsDim;
      for (const c of cols) s += sensory_w[row + c];
      I[input_idx[j]] = s > 0 ? s : 0;
    }
  }

  _readout(r) {
    const { output_idx, readout_w, readout_gain, readout_bias } = this.a;
    const m = [0, 0, 0, 0];
    for (let a = 0; a < 4; a++) {
      let s = 0;
      for (let k = 0; k < this.nOut; k++) s += readout_w[a * this.nOut + k] * r[output_idx[k]];
      m[a] = s;
    }
    if (this.meta.normalize_readout) {
      const mean = (m[0] + m[1] + m[2] + m[3]) / 4;
      let v = 0;
      for (let a = 0; a < 4; a++) v += (m[a] - mean) ** 2;
      const std = Math.sqrt(v / 3); // unbiased, as torch.std
      for (let a = 0; a < 4; a++) m[a] = (m[a] - mean) / (std + 1e-4);
    }
    return m.map((x, a) => x * readout_gain[a] + readout_bias[a]);
  }

  _critic(r) {
    if (!this.hasCritic) return 0;
    const { critic_idx, critic_w, critic_b } = this.a;
    let s = critic_b[0];
    for (let k = 0; k < critic_idx.length; k++) s += critic_w[k] * r[critic_idx[k]];
    return s;
  }

  /**
   * Runs the brain on a board. `valid` (4 booleans) masks moves that change nothing.
   * Returns, for each recurrent step, the firing rates and the move scores the brain
   * would give if it stopped there, plus the final move, its probabilities and the
   * dopamine critic's prediction of reward still to come.
   */
  think(board, valid = [true, true, true, true]) {
    const { row_ptr, col, val, alpha, bias } = this.a;
    const n = this.n;
    const h = this._h.fill(0);
    let r = this._r.fill(0);
    this._sensory(board);
    const I = this._I;
    const rates = [];
    const logits = [];
    for (let t = 0; t < this.steps; t++) {
      // Every neuron reads the previous step's rates, r, before any are replaced.
      for (let i = 0; i < n; i++) {
        let acc = 0;
        for (let k = row_ptr[i], end = row_ptr[i + 1]; k < end; k++) acc += val[k] * r[col[k]];
        h[i] += alpha[i] * (-h[i] + acc + I[i] + bias[i]);
      }
      const rt = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = Math.tanh(h[i]);
        rt[i] = x > 0 ? x : 0;
      }
      r = rt;
      rates.push(rt);
      logits.push(this._readout(rt));
    }
    const last = logits[logits.length - 1];
    let move = -1;
    for (let a = 0; a < 4; a++) if (valid[a] && (move < 0 || last[a] > last[move])) move = a;
    return { rates, logits, probs: maskedSoftmax(last, valid), move, value: this._critic(r) };
  }
}

export function maskedSoftmax(logits, valid) {
  const mx = Math.max(...logits.filter((_, a) => valid[a]));
  const e = logits.map((x, a) => (valid[a] ? Math.exp(x - mx) : 0));
  const z = e.reduce((s, x) => s + x, 0) || 1;
  return e.map((x) => x / z);
}
