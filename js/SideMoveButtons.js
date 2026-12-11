// 3Dビューの辺の移動ボタン：台座の4辺それぞれの外側（辺の中央の縮尺バーの文字・地表の縁のさらに外）に置き、
// 押すとその辺の方角へ中心点を移動する（移動のしかたはコンパスと同じ）
// 図形と一緒に動くよう、描画のたびにボタンの位置と矢印の向きを画面上の辺に合わせる

// TerrainViewer.sideAnchors() と同じ順（北・東・南・西）
const SIDES = [
  { az: 0, name: '北' },
  { az: 90, name: '東' },
  { az: 180, name: '南' },
  { az: 270, name: '西' },
];

// 右向きの矢印（画面上で台座の外へ向かう向きに回して使う）
const ARROW_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5"
  stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M12.5 6l6 6-6 6"/></svg>`;

const RADIUS = 18; // ボタンの半径(px)。CSS の .side-move の大きさと合わせる
const GAP = 4;     // 縮尺バーの文字（または地表の縁）とボタンの間(px)

export class SideMoveButtons {
  /**
   * @param {HTMLElement} layer ボタンを入れる要素（3Dビュー全体に重ねる）
   * @param {import('./TerrainViewer.js').TerrainViewer} viewer
   * @param {(azimuth: number) => void} onMove ボタンが押されたとき（移動する方位角。度。北=0、東=90）
   */
  constructor(layer, viewer, onMove) {
    this.layer = layer;
    this.viewer = viewer;
    this.visible = false;
    this.buttons = SIDES.map(({ az, name }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'side-move hidden';
      btn.title = `${name}へ中心点を移動します（領域の20%）`;
      btn.setAttribute('aria-label', `${name}へ移動`);
      btn.innerHTML = ARROW_ICON;
      btn.addEventListener('click', () => onMove(az));
      layer.append(btn);
      return btn;
    });
  }

  /** 表示・非表示（表示にしたら、次の描画で位置を合わせてから見せる） */
  setVisible(on) {
    this.visible = on;
    if (on) this.viewer.requestRender();
    else for (const btn of this.buttons) btn.classList.add('hidden');
  }

  /** 3Dを作っている間は押せなくする */
  setBusy(busy) {
    for (const btn of this.buttons) btn.disabled = busy;
  }

  /** ボタンを画面上の辺の位置に合わせる（描画のたびに呼ぶ） */
  update() {
    if (!this.visible) return;
    const anchors = this.viewer.sideAnchors();
    const w = this.layer.clientWidth;
    const h = this.layer.clientHeight;
    this.buttons.forEach((btn, i) => {
      const a = anchors[i];
      const d = a ? a.reach + GAP + RADIUS : 0;
      const x = a ? a.x + a.ux * d : 0;
      const y = a ? a.y + a.uy * d : 0;
      // 画面からはみ出す（拡大して辺が画面の外にある）ときは出さない
      const show = !!a && a.visible && x >= RADIUS && x <= w - RADIUS && y >= RADIUS && y <= h - RADIUS;
      btn.classList.toggle('hidden', !show);
      if (!show) return;
      btn.style.left = `${x}px`;
      btn.style.top = `${y}px`;
      btn.firstElementChild.style.transform = `rotate(${Math.atan2(a.uy, a.ux)}rad)`;
    });
  }
}
