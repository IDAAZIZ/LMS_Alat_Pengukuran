class BaseSimulator {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) throw new Error(`Container ${containerId} not found`);
        this.container.classList.add('sim-container');
        this.container.style.position = 'relative';
        this.container.style.fontFamily = 'sans-serif, Arial';
        this.container.style.width = '100%';
    }

    dispatchComplete(score, xp) {
        document.dispatchEvent(new CustomEvent('sim-complete', {
            detail: { simType: this.constructor.name, score, xp }
        }));
    }

    dispatchAction(action, data) {
        document.dispatchEvent(new CustomEvent('sim-action', {
            detail: { simType: this.constructor.name, action, data }
        }));
    }

    addDisclaimer() {
        const disclaimer = document.createElement('div');
        disclaimer.className = 'sim-disclaimer';
        disclaimer.style.cssText = 'font-size: 0.8em; color: #666; margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; text-align: center; width: 100%; clear: both;';
        disclaimer.textContent = 'Ini adalah simulasi pembelajaran. Sila rujuk manual dan SOP alat sebenar semasa menjalankan kerja amali.';
        this.container.appendChild(disclaimer);
    }

    destroy() {
        this.container.innerHTML = '';
    }
}

// ---------------------------------------------------------
// 1. MultimeterSim
// ---------------------------------------------------------
class MultimeterSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.state = {
            functionMode: 'OFF',
            range: null,
            terminals: [],
            connection: null,
            targetValue: 0
        };
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .mm-layout { display: flex; gap: 20px; flex-wrap: wrap; }
                .mm-body { background: #2b2b2b; border-radius: 15px; padding: 20px; width: 280px; color: white; display: flex; flex-direction: column; align-items: center; box-shadow: inset 0 0 10px #000, 0 10px 20px rgba(0,0,0,0.5); border: 2px solid #444; }
                .mm-lcd { background: #7b8e7b; width: 90%; height: 60px; border-radius: 5px; margin-bottom: 20px; display: flex; justify-content: flex-end; align-items: center; padding: 0 15px; font-family: 'Courier New', monospace; font-size: 2.2em; color: #111; box-shadow: inset 0 2px 10px rgba(0,0,0,0.4); text-shadow: 1px 1px 1px rgba(255,255,255,0.2); }
                .mm-rotary-container { width: 140px; height: 140px; border-radius: 50%; background: #1a1a1a; position: relative; margin: 15px 0; display: flex; justify-content: center; align-items: center; box-shadow: inset 0 2px 10px rgba(0,0,0,0.8); border: 1px solid #333; }
                .mm-rotary { width: 90px; height: 90px; border-radius: 50%; background: #444; position: absolute; transition: transform 0.3s; cursor: pointer; box-shadow: 0 5px 10px rgba(0,0,0,0.5); border: 2px solid #555; }
                .mm-rotary::after { content: ''; position: absolute; top: 10px; left: 40px; width: 6px; height: 35px; background: #fff; border-radius: 3px; }
                .mm-terminals { display: flex; gap: 15px; margin-top: 20px; width: 100%; justify-content: center; }
                .mm-terminal-wrap { display: flex; flex-direction: column; align-items: center; font-size: 12px; gap: 5px; color: #ccc; }
                .mm-terminal { width: 36px; height: 36px; border-radius: 50%; background: #111; border: 4px solid #555; cursor: pointer; position: relative; box-shadow: inset 0 2px 5px #000; }
                .mm-terminal.red { border-color: #c62828; }
                .mm-terminal.black { border-color: #424242; }
                .mm-terminal.active::after { content: ''; position: absolute; top: 8px; left: 8px; width: 12px; height: 12px; border-radius: 50%; background: currentColor; box-shadow: 0 0 5px currentColor; }
                .mm-terminal.red.active::after { background: #ff5252; }
                .mm-terminal.black.active::after { background: #9e9e9e; }
                
                .mm-controls { flex: 1; min-width: 300px; padding: 20px; background: #f8f9fa; border-radius: 10px; border: 1px solid #e0e0e0; }
                .mm-btn { padding: 10px 15px; margin: 4px; cursor: pointer; border: 1px solid #ccc; border-radius: 5px; background: #fff; font-size: 14px; min-width: 44px; min-height: 44px; transition: all 0.2s; }
                .mm-btn:hover { background: #eee; }
                .mm-btn.active { background: #1976d2; color: white; border-color: #1565c0; }
                .mm-measure-btn { background: #2e7d32; color: white; font-weight: bold; width: 100%; margin-top: 20px; font-size: 16px; border-color: #1b5e20; }
                .mm-measure-btn:hover { background: #1b5e20; }
                .mm-feedback { margin-top: 15px; font-weight: bold; min-height: 40px; padding: 10px; border-radius: 5px; }
            </style>
            <div class="mm-layout">
                <div class="mm-body">
                    <div class="mm-lcd" id="mm-display">OFF</div>
                    <div class="mm-rotary-container">
                        <div class="mm-rotary" id="mm-dial" style="transform: rotate(-90deg)"></div>
                    </div>
                    <div class="mm-terminals">
                        <div class="mm-terminal-wrap">
                            <span>10A</span>
                            <div class="mm-terminal red" data-terminal="10A"></div>
                        </div>
                        <div class="mm-terminal-wrap">
                            <span>COM</span>
                            <div class="mm-terminal black" data-terminal="COM"></div>
                        </div>
                        <div class="mm-terminal-wrap">
                            <span>V/Ω</span>
                            <div class="mm-terminal red" data-terminal="V/Ohm"></div>
                        </div>
                    </div>
                </div>
                <div class="mm-controls">
                    <h3 style="margin-top:0">Kawalan (Controls)</h3>
                    <div style="margin-bottom: 15px;">
                        <strong>Fungsi (Function):</strong><br>
                        <button class="mm-btn active" data-func="OFF">OFF</button>
                        <button class="mm-btn" data-func="DC V">DC V</button>
                        <button class="mm-btn" data-func="AC V">AC V</button>
                        <button class="mm-btn" data-func="Ohm">Ω</button>
                        <button class="mm-btn" data-func="DC A">DC A</button>
                        <button class="mm-btn" data-func="AC A">AC A</button>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong>Julat (Range):</strong><br>
                        <button class="mm-btn" data-range="auto">Auto</button>
                        <button class="mm-btn" data-range="low">Rendah (Low)</button>
                        <button class="mm-btn" data-range="high">Tinggi (High)</button>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong>Sambungan Litar (Circuit):</strong><br>
                        <button class="mm-btn" data-conn="Series">Siri (Series)</button>
                        <button class="mm-btn" data-conn="Parallel">Selari (Parallel)</button>
                        <button class="mm-btn" data-conn="None">Tiada Kuasa</button>
                    </div>
                    <button class="mm-btn mm-measure-btn" id="mm-measure">UKUR (MEASURE)</button>
                    <div id="mm-feedback" class="mm-feedback" style="display:none;"></div>
                </div>
            </div>
        `;

        this.bindEvents();
        this.addDisclaimer();
        this.targetValue = (Math.random() * 9 + 1).toFixed(2);
    }

    bindEvents() {
        const dial = this.container.querySelector('#mm-dial');
        const display = this.container.querySelector('#mm-display');
        const funcBtns = this.container.querySelectorAll('[data-func]');
        const rangeBtns = this.container.querySelectorAll('[data-range]');
        const connBtns = this.container.querySelectorAll('[data-conn]');
        const terminals = this.container.querySelectorAll('.mm-terminal');
        const measureBtn = this.container.querySelector('#mm-measure');
        const feedback = this.container.querySelector('#mm-feedback');

        const angles = { 'OFF': -90, 'DC V': -45, 'AC V': 0, 'Ohm': 45, 'DC A': 90, 'AC A': 135 };

        funcBtns.forEach(btn => btn.addEventListener('click', () => {
            funcBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            this.state.functionMode = btn.dataset.func;
            dial.style.transform = `rotate(${angles[this.state.functionMode]}deg)`;
            if (this.state.functionMode === 'OFF') display.textContent = 'OFF';
            else display.textContent = '0.00';
            this.dispatchAction('select-function', this.state.functionMode);
            feedback.style.display = 'none';
        }));

        rangeBtns.forEach(btn => btn.addEventListener('click', () => {
            rangeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            this.state.range = btn.dataset.range;
            feedback.style.display = 'none';
        }));

        connBtns.forEach(btn => btn.addEventListener('click', () => {
            connBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            this.state.connection = btn.dataset.conn;
            feedback.style.display = 'none';
        }));

        terminals.forEach(term => term.addEventListener('click', () => {
            const t = term.dataset.terminal;
            if (this.state.terminals.includes(t)) {
                this.state.terminals = this.state.terminals.filter(x => x !== t);
                term.classList.remove('active');
            } else {
                if (this.state.terminals.length >= 2) return;
                this.state.terminals.push(t);
                term.classList.add('active');
            }
            feedback.style.display = 'none';
        }));

        measureBtn.addEventListener('click', () => {
            feedback.style.display = 'block';
            feedback.style.backgroundColor = '#ffebee';
            feedback.style.color = '#c62828';
            
            if (this.state.functionMode === 'OFF') {
                feedback.textContent = 'Ralat: Multimeter belum dihidupkan (OFF).';
                return;
            }
            if (!this.state.range) {
                feedback.textContent = 'Ralat: Sila pilih julat (Range).';
                return;
            }
            if (this.state.terminals.length !== 2 || !this.state.terminals.includes('COM')) {
                feedback.textContent = 'Ralat: Sambungan tidak tepat. Mesti gunakan COM dan satu lagi terminal.';
                return;
            }
            if (!this.state.connection) {
                feedback.textContent = 'Ralat: Sila pilih jenis sambungan litar.';
                return;
            }

            let isCorrect = true;
            let unit = '';
            
            if (this.state.functionMode.includes('V')) {
                unit = 'V';
                if (!this.state.terminals.includes('V/Ohm')) {
                    feedback.textContent = 'Ralat: Untuk voltan, guna terminal V/Ω.';
                    isCorrect = false;
                } else if (this.state.connection !== 'Parallel') {
                    feedback.textContent = 'Ralat: Voltan mesti diukur secara selari (Parallel).';
                    isCorrect = false;
                }
            } else if (this.state.functionMode.includes('A')) {
                unit = 'A';
                if (this.state.connection !== 'Series') {
                    feedback.textContent = 'Ralat: Arus mesti diukur secara siri (Series).';
                    isCorrect = false;
                } else if (!this.state.terminals.includes('10A') && this.state.range === 'high') {
                    display.textContent = 'OL';
                    feedback.textContent = 'Amaran: Lebihan beban (Overload). Guna terminal 10A untuk arus tinggi.';
                    isCorrect = false;
                } else if (!this.state.terminals.includes('V/Ohm') && this.state.range !== 'high') {
                    feedback.textContent = 'Ralat: Untuk arus rendah, guna terminal V/Ω. Arus tinggi guna 10A.';
                    isCorrect = false;
                }
            } else if (this.state.functionMode === 'Ohm') {
                unit = 'Ω';
                if (!this.state.terminals.includes('V/Ohm')) {
                    feedback.textContent = 'Ralat: Untuk rintangan, guna terminal V/Ω.';
                    isCorrect = false;
                } else if (this.state.connection !== 'None') {
                    feedback.textContent = 'Ralat: Rintangan mesti diukur tanpa bekalan kuasa (Power Off).';
                    isCorrect = false;
                }
            }

            if (isCorrect) {
                display.textContent = `${this.targetValue}`;
                feedback.style.backgroundColor = '#e8f5e9';
                feedback.style.color = '#2e7d32';
                feedback.textContent = `Ukuran berjaya! Bacaan: ${this.targetValue} ${unit}. +25 XP`;
                this.dispatchComplete(100, 25);
            }
        });
    }
}

// ---------------------------------------------------------
// 2. OscilloscopeSim
// ---------------------------------------------------------
class OscilloscopeSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.inputSource = { type: 'Sine', freq: 1000, amp: 2, offset: 0, on: true }; // default input
        this.settings = {
            vDiv: 1, // V/div
            tDiv: 0.001, // s/div (1ms)
            yPos: 0, // divisions
            trigger: 0 // Volts
        };
        this.animationId = null;
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .osc-layout { display: flex; gap: 20px; flex-wrap: wrap; background: #222; padding: 20px; border-radius: 10px; color: white;}
                .osc-screen-wrap { flex: 2; min-width: 300px; }
                canvas.osc-canvas { width: 100%; height: auto; max-width: 600px; background: #001100; border: 15px solid #444; border-radius: 10px; box-shadow: 0 0 20px rgba(0,0,0,0.8); }
                .osc-controls { flex: 1; min-width: 250px; background: #333; padding: 15px; border-radius: 5px; }
                .osc-control-group { margin-bottom: 15px; background: #444; padding: 10px; border-radius: 5px; }
                .osc-control-group label { display: block; font-size: 14px; margin-bottom: 5px; color: #aaa; }
                .osc-select, .osc-slider { width: 100%; padding: 8px; border-radius: 4px; background: #222; color: white; border: 1px solid #555; }
                .osc-measurements { margin-top: 15px; padding: 10px; background: #000; color: #0f0; font-family: monospace; border-radius: 5px; border: 1px solid #0f0; }
            </style>
            <div class="osc-layout">
                <div class="osc-screen-wrap">
                    <canvas class="osc-canvas" id="osc-canvas" width="600" height="400"></canvas>
                    <div class="osc-measurements" id="osc-meas">Vpp: -- V | Freq: -- Hz</div>
                </div>
                <div class="osc-controls">
                    <h3>Kawalan (Controls)</h3>
                    <div class="osc-control-group">
                        <label>Volts/Div</label>
                        <select class="osc-select" id="osc-vdiv">
                            <option value="0.1">0.1V</option><option value="0.2">0.2V</option>
                            <option value="0.5">0.5V</option><option value="1" selected>1V</option>
                            <option value="2">2V</option><option value="5">5V</option>
                        </select>
                    </div>
                    <div class="osc-control-group">
                        <label>Time/Div</label>
                        <select class="osc-select" id="osc-tdiv">
                            <option value="0.0001">100μs</option><option value="0.0002">200μs</option>
                            <option value="0.0005">500μs</option><option value="0.001" selected>1ms</option>
                            <option value="0.002">2ms</option><option value="0.005">5ms</option>
                            <option value="0.01">10ms</option>
                        </select>
                    </div>
                    <div class="osc-control-group">
                        <label>Y-Position (Divisions) <span id="osc-ypos-val">0</span></label>
                        <input type="range" class="osc-slider" id="osc-ypos" min="-4" max="4" step="0.1" value="0">
                    </div>
                    <div class="osc-control-group">
                        <label>Trigger Level (V) <span id="osc-trig-val">0</span></label>
                        <input type="range" class="osc-slider" id="osc-trig" min="-4" max="4" step="0.1" value="0">
                    </div>
                </div>
            </div>
        `;
        
        this.canvas = this.container.querySelector('#osc-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.bindEvents();
        this.startRender();
        this.addDisclaimer();
    }

    bindEvents() {
        this.container.querySelector('#osc-vdiv').addEventListener('change', e => {
            this.settings.vDiv = parseFloat(e.target.value);
            this.updateMeasurements();
        });
        this.container.querySelector('#osc-tdiv').addEventListener('change', e => {
            this.settings.tDiv = parseFloat(e.target.value);
            this.updateMeasurements();
        });
        this.container.querySelector('#osc-ypos').addEventListener('input', e => {
            this.settings.yPos = parseFloat(e.target.value);
            this.container.querySelector('#osc-ypos-val').textContent = this.settings.yPos;
        });
        this.container.querySelector('#osc-trig').addEventListener('input', e => {
            this.settings.trigger = parseFloat(e.target.value);
            this.container.querySelector('#osc-trig-val').textContent = this.settings.trigger;
        });
    }

    setInput(source) {
        this.inputSource = source; // from Signal Generator
        this.updateMeasurements();
    }

    updateMeasurements() {
        const meas = this.container.querySelector('#osc-meas');
        if (this.inputSource.on) {
            meas.textContent = `Vpp: ${(this.inputSource.amp * 2).toFixed(2)}V | Freq: ${this.inputSource.freq}Hz`;
        } else {
            meas.textContent = `Vpp: 0V | Freq: 0Hz`;
        }
    }

    startRender() {
        const render = () => {
            this.drawOscilloscope();
            this.animationId = requestAnimationFrame(render);
        };
        render();
    }

    drawOscilloscope() {
        const { ctx, canvas } = this;
        const width = canvas.width;
        const height = canvas.height;
        
        // Clear background
        ctx.fillStyle = '#001100';
        ctx.fillRect(0, 0, width, height);
        
        // Draw Grid
        ctx.strokeStyle = '#005500';
        ctx.lineWidth = 1;
        const cols = 10;
        const rows = 8;
        const dx = width / cols;
        const dy = height / rows;
        
        ctx.beginPath();
        for(let i=0; i<=cols; i++) { ctx.moveTo(i*dx, 0); ctx.lineTo(i*dx, height); }
        for(let j=0; j<=rows; j++) { ctx.moveTo(0, j*dy); ctx.lineTo(width, j*dy); }
        ctx.stroke();

        // Draw sub-divisions on center axes
        ctx.strokeStyle = '#006600';
        ctx.beginPath();
        for(let i=0; i<=cols*5; i++) {
            let x = i * (dx/5);
            ctx.moveTo(x, height/2 - 5); ctx.lineTo(x, height/2 + 5);
        }
        for(let j=0; j<=rows*5; j++) {
            let y = j * (dy/5);
            ctx.moveTo(width/2 - 5, y); ctx.lineTo(width/2 + 5, y);
        }
        ctx.stroke();

        // Draw Waveform
        if (this.inputSource.on) {
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 2;
            ctx.beginPath();

            const { type, freq, amp, offset } = this.inputSource;
            const { vDiv, tDiv, yPos } = this.settings;
            
            const totalTime = tDiv * cols; 
            const pixelsPerSecond = width / totalTime;
            const pixelsPerVolt = dy / vDiv;

            // Trigger phase offset calculation (simplified)
            let phaseOffset = (Date.now() / 1000) % (1/freq); 

            for (let x = 0; x < width; x++) {
                let t = (x / pixelsPerSecond) + phaseOffset;
                let v = offset;

                if (type === 'Sine') {
                    v += amp * Math.sin(2 * Math.PI * freq * t);
                } else if (type === 'Square') {
                    v += amp * Math.sign(Math.sin(2 * Math.PI * freq * t));
                } else if (type === 'Triangle') {
                    v += amp * (2/Math.PI) * Math.asin(Math.sin(2 * Math.PI * freq * t));
                }

                // Y position in pixels
                let y = (height / 2) - (v * pixelsPerVolt) - (yPos * dy);
                
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }

    destroy() {
        if(this.animationId) cancelAnimationFrame(this.animationId);
        super.destroy();
    }
}

// ---------------------------------------------------------
// 3. SignalGenSim
// ---------------------------------------------------------
class SignalGenSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.state = { type: 'Sine', freq: 1000, amp: 2, offset: 0, on: false };
        this.connectedOsc = null;
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .sg-layout { background: #e0e0e0; padding: 20px; border-radius: 10px; border: 2px solid #ccc; max-width: 500px; }
                .sg-panel { background: #fff; padding: 15px; border-radius: 5px; margin-bottom: 15px; box-shadow: inset 0 0 5px rgba(0,0,0,0.1); }
                .sg-row { display: flex; align-items: center; margin-bottom: 10px; justify-content: space-between; }
                .sg-row label { font-weight: bold; width: 120px; }
                .sg-input { padding: 8px; border: 1px solid #ccc; border-radius: 4px; width: 120px; }
                .sg-select { padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
                .sg-btn { padding: 10px 15px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; width: 100%; transition: background 0.3s; }
                .sg-btn.on { background: #4CAF50; }
                .sg-btn-connect { padding: 10px; background: #2196F3; color: white; border: none; border-radius: 5px; cursor: pointer; width: 100%; margin-top: 10px; }
            </style>
            <div class="sg-layout">
                <h2>Penjana Isyarat (Signal Generator)</h2>
                <div class="sg-panel">
                    <div class="sg-row">
                        <label>Jenis Gelombang (Waveform)</label>
                        <select class="sg-select" id="sg-type">
                            <option value="Sine">Sine</option>
                            <option value="Square">Square</option>
                            <option value="Triangle">Triangle</option>
                        </select>
                    </div>
                    <div class="sg-row">
                        <label>Frekuensi (Frequency)</label>
                        <div>
                            <input type="number" class="sg-input" id="sg-freq" value="1000" min="1">
                            <select class="sg-select" id="sg-freq-unit">
                                <option value="1" selected>Hz</option>
                                <option value="1000">kHz</option>
                            </select>
                        </div>
                    </div>
                    <div class="sg-row">
                        <label>Amplitud (Amplitude) Vpeak</label>
                        <input type="range" id="sg-amp" min="0.1" max="10" step="0.1" value="2" style="flex:1; margin:0 10px;">
                        <span id="sg-amp-val">2.0 V</span>
                    </div>
                    <div class="sg-row">
                        <label>DC Offset (V)</label>
                        <input type="range" id="sg-offset" min="-5" max="5" step="0.1" value="0" style="flex:1; margin:0 10px;">
                        <span id="sg-offset-val">0.0 V</span>
                    </div>
                </div>
                <button class="sg-btn" id="sg-toggle">OUTPUT: OFF</button>
            </div>
        `;
        
        this.bindEvents();
        this.addDisclaimer();
    }

    bindEvents() {
        const updateParams = () => {
            this.state.type = this.container.querySelector('#sg-type').value;
            const freqVal = parseFloat(this.container.querySelector('#sg-freq').value);
            const freqUnit = parseFloat(this.container.querySelector('#sg-freq-unit').value);
            this.state.freq = freqVal * freqUnit;
            this.state.amp = parseFloat(this.container.querySelector('#sg-amp').value);
            this.state.offset = parseFloat(this.container.querySelector('#sg-offset').value);
            
            this.container.querySelector('#sg-amp-val').textContent = this.state.amp.toFixed(1) + ' V';
            this.container.querySelector('#sg-offset-val').textContent = this.state.offset.toFixed(1) + ' V';
            
            this.notifyOscilloscope();
        };

        this.container.querySelector('#sg-type').addEventListener('change', updateParams);
        this.container.querySelector('#sg-freq').addEventListener('input', updateParams);
        this.container.querySelector('#sg-freq-unit').addEventListener('change', updateParams);
        this.container.querySelector('#sg-amp').addEventListener('input', updateParams);
        this.container.querySelector('#sg-offset').addEventListener('input', updateParams);

        const toggleBtn = this.container.querySelector('#sg-toggle');
        toggleBtn.addEventListener('click', () => {
            this.state.on = !this.state.on;
            if(this.state.on) {
                toggleBtn.textContent = 'OUTPUT: ON';
                toggleBtn.classList.add('on');
            } else {
                toggleBtn.textContent = 'OUTPUT: OFF';
                toggleBtn.classList.remove('on');
            }
            updateParams();
        });
    }

    connectToOscilloscope(oscSimInstance) {
        this.connectedOsc = oscSimInstance;
        this.notifyOscilloscope();
    }

    notifyOscilloscope() {
        if(this.connectedOsc) {
            this.connectedOsc.setInput({...this.state});
        }
    }
}

// ---------------------------------------------------------
// 4. WheatstonesSim
// ---------------------------------------------------------
class WheatstonesSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.state = { r1: 100, r2: 100, r3: 100, rx: 150 };
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .wb-layout { display: flex; flex-wrap: wrap; gap: 20px; background: #fff; padding: 20px; border-radius: 10px; border: 1px solid #ddd; }
                .wb-diagram { flex: 1; min-width: 300px; text-align: center; position: relative; }
                .wb-controls { flex: 1; min-width: 250px; background: #f9f9f9; padding: 20px; border-radius: 10px; }
                .wb-input-group { margin-bottom: 15px; }
                .wb-input-group label { display: block; margin-bottom: 5px; font-weight: bold; }
                .wb-input { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; }
                .wb-galvo { font-size: 24px; font-weight: bold; margin: 20px 0; padding: 15px; background: #eee; border-radius: 5px; text-align: center; border: 2px solid #ccc;}
                .wb-seimbang { color: green; border-color: green; background: #e8f5e9; }
                .wb-tak-seimbang { color: red; border-color: red; background: #ffebee; }
            </style>
            <div class="wb-layout">
                <div class="wb-diagram">
                    <svg width="300" height="300" viewBox="0 0 300 300">
                        <line x1="150" y1="20" x2="50" y2="150" stroke="#333" stroke-width="4"/>
                        <line x1="150" y1="20" x2="250" y2="150" stroke="#333" stroke-width="4"/>
                        <line x1="50" y1="150" x2="150" y2="280" stroke="#333" stroke-width="4"/>
                        <line x1="250" y1="150" x2="150" y2="280" stroke="#333" stroke-width="4"/>
                        <line x1="50" y1="150" x2="250" y2="150" stroke="#999" stroke-width="2" stroke-dasharray="5,5"/>
                        
                        <circle cx="150" cy="150" r="25" fill="#fff" stroke="#333" stroke-width="3"/>
                        <text x="150" y="157" font-size="20" text-anchor="middle" font-weight="bold">G</text>
                        
                        <rect x="70" y="65" width="40" height="20" fill="#fff" stroke="#333" stroke-width="2" transform="rotate(52 90 75)"/>
                        <text x="75" y="75" font-size="14" font-weight="bold">R1</text>
                        
                        <rect x="190" y="65" width="40" height="20" fill="#fff" stroke="#333" stroke-width="2" transform="rotate(-52 210 75)"/>
                        <text x="210" y="75" font-size="14" font-weight="bold">R2</text>
                        
                        <rect x="70" y="195" width="40" height="20" fill="#fff" stroke="#333" stroke-width="2" transform="rotate(-52 90 205)"/>
                        <text x="80" y="225" font-size="14" font-weight="bold">R3</text>
                        
                        <rect x="190" y="195" width="40" height="20" fill="#fff" stroke="#333" stroke-width="2" transform="rotate(52 210 205)"/>
                        <text x="210" y="225" font-size="14" font-weight="bold">Rx</text>
                    </svg>
                </div>
                <div class="wb-controls">
                    <h3>Laraskan Rintangan (Adjust Resistance)</h3>
                    <div class="wb-input-group">
                        <label>R1 (Ω):</label>
                        <input type="number" id="wb-r1" class="wb-input" value="100" min="1">
                    </div>
                    <div class="wb-input-group">
                        <label>R2 (Ω):</label>
                        <input type="number" id="wb-r2" class="wb-input" value="100" min="1">
                    </div>
                    <div class="wb-input-group">
                        <label>R3 (Ω):</label>
                        <input type="range" id="wb-r3-slider" min="1" max="500" value="100" style="width:100%">
                        <div style="text-align:center; font-weight:bold" id="wb-r3-val">100 Ω</div>
                    </div>
                    
                    <div class="wb-galvo" id="wb-galvo">Galvanometer: 0.00 mA</div>
                    
                    <button class="mm-btn mm-measure-btn" id="wb-check">SEMAK (CHECK Rx)</button>
                </div>
            </div>
        `;
        
        this.bindEvents();
        this.updateBridge();
        this.addDisclaimer();
    }

    bindEvents() {
        const update = () => {
            this.state.r1 = parseFloat(this.container.querySelector('#wb-r1').value) || 1;
            this.state.r2 = parseFloat(this.container.querySelector('#wb-r2').value) || 1;
            this.state.r3 = parseFloat(this.container.querySelector('#wb-r3-slider').value);
            this.container.querySelector('#wb-r3-val').textContent = this.state.r3 + ' Ω';
            this.updateBridge();
        };

        this.container.querySelector('#wb-r1').addEventListener('input', update);
        this.container.querySelector('#wb-r2').addEventListener('input', update);
        this.container.querySelector('#wb-r3-slider').addEventListener('input', update);
        
        this.container.querySelector('#wb-check').addEventListener('click', () => {
            const ratio1 = this.state.r1 / this.state.r2;
            const ratio2 = this.state.r3 / this.state.rx;
            const diff = Math.abs(ratio1 - ratio2);
            
            if (diff < 0.01) {
                alert(`Tahniah! Litar seimbang. Nilai Rx ialah ${this.state.rx} Ω.`);
                this.dispatchComplete(100, 20);
                this.state.rx = Math.floor(Math.random() * 400 + 50); // new challenge
                this.updateBridge();
            } else {
                alert('Litar belum seimbang. Laraskan R3 sehingga Galvanometer menunjukkan 0.');
            }
        });
    }

    updateBridge() {
        // Simplified bridge voltage calculation
        const V = 5; // 5V supply
        const Va = V * (this.state.r3 / (this.state.r1 + this.state.r3));
        const Vb = V * (this.state.rx / (this.state.r2 + this.state.rx));
        const Vg = Va - Vb;
        
        const galvo = this.container.querySelector('#wb-galvo');
        
        if (Math.abs(Vg) < 0.01) {
            galvo.textContent = 'SEIMBANG (0.00 mA)';
            galvo.className = 'wb-galvo wb-seimbang';
        } else {
            galvo.textContent = `Lentongan: ${(Vg * 10).toFixed(2)} mA`;
            galvo.className = 'wb-galvo wb-tak-seimbang';
        }
    }
}

// ---------------------------------------------------------
// 5. ClampMeterSim
// ---------------------------------------------------------
class ClampMeterSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .cm-layout { display: flex; flex-direction: column; align-items: center; background: #fff; padding: 20px; border-radius: 10px; border: 1px solid #ddd; }
                .cm-meter { width: 150px; background: #333; border-radius: 10px; padding: 15px; color: white; position: relative; margin-top: 50px; text-align: center; box-shadow: 0 10px 20px rgba(0,0,0,0.3); }
                .cm-jaw-left, .cm-jaw-right { position: absolute; top: -50px; width: 30px; height: 70px; border: 15px solid #222; border-bottom: none; }
                .cm-jaw-left { left: 20px; border-right: none; border-radius: 40px 0 0 0; transition: transform 0.3s; transform-origin: bottom right; }
                .cm-jaw-right { right: 20px; border-left: none; border-radius: 0 40px 0 0; transition: transform 0.3s; transform-origin: bottom left; }
                .cm-meter.open .cm-jaw-left { transform: rotate(-20deg); }
                .cm-meter.open .cm-jaw-right { transform: rotate(20deg); }
                .cm-lcd { background: #9daea2; height: 50px; border-radius: 5px; margin-top: 20px; display: flex; justify-content: flex-end; align-items: center; padding: 0 10px; font-family: monospace; font-size: 24px; color: #000; }
                
                .cm-wires { display: flex; gap: 40px; margin-top: 40px; }
                .cm-wire-group { text-align: center; cursor: pointer; padding: 10px; border-radius: 10px; border: 2px dashed transparent; transition: all 0.2s; }
                .cm-wire-group:hover { background: #f0f0f0; border-color: #ccc; }
                .cm-wire { width: 15px; height: 100px; display: inline-block; margin: 0 5px; box-shadow: inset -2px 0 5px rgba(0,0,0,0.5); }
                .wire-live { background: #d32f2f; } /* Coklat/Merah */
                .wire-neutral { background: #1976d2; } /* Biru/Hitam */
                .wire-earth { background: #388e3c; } /* Hijau */
                
                .cm-trigger { margin-top: 20px; padding: 10px 20px; background: #ff9800; border: none; border-radius: 5px; color: white; font-weight: bold; cursor: pointer; }
            </style>
            <div class="cm-layout">
                <h3>Simulasi Meter Pengapit (Clamp Meter)</h3>
                <p>Misi: Ukur arus <strong>5.2A</strong> pada wayar hidup (Live).</p>
                
                <div class="cm-meter" id="cm-meter">
                    <div class="cm-jaw-left"></div>
                    <div class="cm-jaw-right"></div>
                    <div style="margin-top: 20px; font-weight:bold; color: #ff9800;">CLAMP</div>
                    <div class="cm-lcd" id="cm-lcd">0.00 A</div>
                </div>
                
                <button class="cm-trigger" id="cm-trigger">Buka/Tutup Pengapit (Trigger)</button>
                
                <div class="cm-wires">
                    <div class="cm-wire-group" data-type="single">
                        <div class="cm-wire wire-live"></div>
                        <div>Wayar Hidup Sahaja</div>
                    </div>
                    <div class="cm-wire-group" data-type="cable">
                        <div class="cm-wire wire-live"></div>
                        <div class="cm-wire wire-neutral"></div>
                        <div>Kabel Penuh (L & N)</div>
                    </div>
                </div>
                <div id="cm-msg" style="margin-top: 20px; font-weight: bold; min-height: 20px;"></div>
            </div>
        `;
        
        this.bindEvents();
        this.addDisclaimer();
    }

    bindEvents() {
        const meter = this.container.querySelector('#cm-meter');
        const trigger = this.container.querySelector('#cm-trigger');
        const lcd = this.container.querySelector('#cm-lcd');
        const msg = this.container.querySelector('#cm-msg');
        let isOpen = false;

        trigger.addEventListener('click', () => {
            isOpen = !isOpen;
            if (isOpen) {
                meter.classList.add('open');
                lcd.textContent = '0.00 A';
                msg.textContent = '';
            } else {
                meter.classList.remove('open');
            }
        });

        this.container.querySelectorAll('.cm-wire-group').forEach(grp => {
            grp.addEventListener('click', () => {
                if (!isOpen) {
                    msg.style.color = 'red';
                    msg.textContent = 'Ralat: Sila tekan Trigger untuk buka pengapit dahulu.';
                    return;
                }
                
                meter.classList.remove('open');
                isOpen = false;
                
                const type = grp.dataset.type;
                if (type === 'single') {
                    lcd.textContent = '5.20 A';
                    msg.style.color = 'green';
                    msg.textContent = 'Tepat! Meter pengapit mengukur medan magnet pada satu wayar.';
                    this.dispatchComplete(100, 15);
                } else {
                    lcd.textContent = '0.01 A';
                    msg.style.color = 'red';
                    msg.innerHTML = 'Ralat: Arus menghampiri 0A. Arus ulang-alik pada L dan N saling membatalkan medan magnet antara satu sama lain.<br>Ukur wayar hidup (L) sahaja.';
                }
            });
        });
    }
}

// ---------------------------------------------------------
// 6. AnalogMeterSim
// ---------------------------------------------------------
class AnalogMeterSim extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.targetValue = 0;
        this.range = 50; // V
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .am-layout { display: flex; flex-direction: column; align-items: center; background: #e0e0e0; padding: 20px; border-radius: 10px; border: 2px solid #aaa; }
                .am-meter-case { background: #fff; padding: 20px; border-radius: 5px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); margin-bottom: 20px; position: relative; }
                canvas.am-canvas { background: #fdfdfd; border: 1px solid #ccc; }
                .am-needle { position: absolute; bottom: 30px; left: 50%; width: 4px; height: 180px; background: red; transform-origin: bottom center; transition: transform 1s cubic-bezier(0.25, 1, 0.5, 1); box-shadow: 2px 2px 2px rgba(0,0,0,0.2); border-radius: 2px 2px 0 0; }
                .am-pivot { position: absolute; bottom: 25px; left: 50%; transform: translateX(-50%); width: 20px; height: 20px; background: #333; border-radius: 50%; border: 3px solid #ccc; }
                
                .am-controls { display: flex; gap: 20px; align-items: center; background: #fff; padding: 15px; border-radius: 5px; width: 100%; max-width: 400px; justify-content: center;}
            </style>
            <div class="am-layout">
                <div class="am-meter-case">
                    <canvas class="am-canvas" id="am-canvas" width="400" height="200"></canvas>
                    <div class="am-needle" id="am-needle" style="transform: translateX(-50%) rotate(-45deg)"></div>
                    <div class="am-pivot"></div>
                </div>
                
                <div class="am-controls">
                    <div>
                        <label>Julat (Range): <strong>0 - 50V</strong></label>
                    </div>
                    <div>
                        <input type="number" id="am-input" placeholder="Masukkan bacaan" style="padding: 10px; width: 150px; border-radius: 5px; border: 1px solid #ccc;">
                        <button class="mm-btn active" id="am-check">Sahkan</button>
                    </div>
                </div>
                <div id="am-msg" style="margin-top: 15px; font-weight: bold;"></div>
            </div>
        `;
        
        this.drawScale();
        this.bindEvents();
        this.generateReading();
        this.addDisclaimer();
    }

    drawScale() {
        const canvas = this.container.querySelector('#am-canvas');
        const ctx = canvas.getContext('2d');
        const cx = 200;
        const cy = 200;
        const r = 160;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Mirror band
        ctx.beginPath();
        ctx.arc(cx, cy, r - 15, Math.PI + 0.2, 2 * Math.PI - 0.2);
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Main Scale line
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI + 0.2, 2 * Math.PI - 0.2);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Markings (0 to 50)
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.font = "12px sans-serif";
        ctx.fillStyle = "#000";
        
        const minAngle = Math.PI + 0.2;
        const maxAngle = 2 * Math.PI - 0.2;
        const rangeAngle = maxAngle - minAngle;

        for (let i = 0; i <= 50; i++) {
            const angle = minAngle + (i / 50) * rangeAngle;
            const x1 = cx + Math.cos(angle) * r;
            const y1 = cy + Math.sin(angle) * r;
            
            let tickLen = 5;
            if (i % 10 === 0) tickLen = 15;
            else if (i % 5 === 0) tickLen = 10;
            
            const x2 = cx + Math.cos(angle) * (r - tickLen);
            const y2 = cy + Math.sin(angle) * (r - tickLen);

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            if (i % 10 === 0) {
                const tx = cx + Math.cos(angle) * (r - 25);
                const ty = cy + Math.sin(angle) * (r - 25);
                ctx.fillText(i.toString(), tx, ty);
            }
        }
    }

    generateReading() {
        // Random value between 5 and 45
        this.targetValue = (Math.random() * 40 + 5).toFixed(1);
        const minAngle = -45; // corresponds to 0
        const maxAngle = 45;  // corresponds to 50
        const angle = minAngle + (this.targetValue / 50) * (maxAngle - minAngle);
        
        setTimeout(() => {
            this.container.querySelector('#am-needle').style.transform = `translateX(-50%) rotate(${angle}deg)`;
        }, 500);
    }

    bindEvents() {
        const btn = this.container.querySelector('#am-check');
        const input = this.container.querySelector('#am-input');
        const msg = this.container.querySelector('#am-msg');

        btn.addEventListener('click', () => {
            const val = parseFloat(input.value);
            if (isNaN(val)) return;

            const error = Math.abs(val - this.targetValue);
            if (error <= 1.0) {
                msg.style.color = 'green';
                msg.textContent = `Tepat! Bacaan sebenar ialah ${this.targetValue}V.`;
                this.dispatchComplete(100, 20);
                setTimeout(() => this.generateReading(), 2000);
            } else {
                msg.style.color = 'red';
                msg.textContent = 'Kurang tepat. Sila perhatikan skala dengan teliti dan cuba lagi.';
            }
        });
    }
}

// ---------------------------------------------------------
// 7. AccuracyVisualizer
// ---------------------------------------------------------
class AccuracyVisualizer extends BaseSimulator {
    constructor(containerId) {
        super(containerId);
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <style>
                .av-layout { background: #fff; padding: 20px; border-radius: 10px; border: 1px solid #ddd; }
                .av-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 20px;}
                .av-card { border: 1px solid #eee; padding: 10px; border-radius: 5px; text-align: center; cursor: pointer; transition: background 0.2s; }
                .av-card:hover { background: #f5f5f5; }
                .av-card.selected { border-color: #2196F3; background: #e3f2fd; }
                .av-target { width: 150px; height: 150px; border-radius: 50%; border: 2px solid #ccc; margin: 0 auto 10px; position: relative; background: radial-gradient(circle, #f44336 0%, #f44336 10%, #fff 11%, #fff 30%, #2196F3 31%, #2196F3 50%, #fff 51%, #fff 70%, #4CAF50 71%, #4CAF50 90%, #fff 91%); }
                .av-dot { position: absolute; width: 10px; height: 10px; background: #000; border-radius: 50%; transform: translate(-50%, -50%); }
                
                .av-calc { margin-top: 30px; padding: 20px; background: #f9f9f9; border-radius: 5px; }
            </style>
            <div class="av-layout">
                <h3>Kejituan (Accuracy) vs Kepersisan (Precision)</h3>
                <p>Klik pada sasaran untuk melihat penerangannya.</p>
                <div class="av-grid">
                    <div class="av-card" data-desc="Kejituan TINGGI, Kepersisan TINGGI (Ideal. Alat dikalibrasi dengan baik dan konsisten)">
                        <div class="av-target" id="tgt-1"></div>
                        <strong>Senario 1</strong>
                    </div>
                    <div class="av-card" data-desc="Kejituan RENDAH, Kepersisan TINGGI (Ralat Sistematik. Alat konsisten tetapi tidak dikalibrasi)">
                        <div class="av-target" id="tgt-2"></div>
                        <strong>Senario 2</strong>
                    </div>
                    <div class="av-card" data-desc="Kejituan TINGGI, Kepersisan RENDAH (Purata tepat, tetapi bacaan berselerak. Kurang dipercayai)">
                        <div class="av-target" id="tgt-3"></div>
                        <strong>Senario 3</strong>
                    </div>
                    <div class="av-card" data-desc="Kejituan RENDAH, Kepersisan RENDAH (Ralat Rawak yang besar. Alat perlu dibaiki)">
                        <div class="av-target" id="tgt-4"></div>
                        <strong>Senario 4</strong>
                    </div>
                </div>
                <div id="av-msg" style="margin-top: 15px; font-weight: bold; min-height: 40px; color: #1976d2; padding: 10px; background: #e3f2fd; border-radius: 5px; display: none;"></div>
                
                <div class="av-calc">
                    <h4>Kalkulator Ralat (Error Calculator)</h4>
                    <div style="display:flex; gap:20px; align-items:center; flex-wrap:wrap;">
                        <div>
                            <label>Nilai Sebenar (True Value):</label><br>
                            <input type="number" id="av-true" value="10.0" style="padding: 8px;">
                        </div>
                        <div>
                            <label>Nilai Diukur (Measured Value):</label><br>
                            <input type="number" id="av-meas" value="9.8" style="padding: 8px;">
                        </div>
                        <button class="mm-btn active" id="av-calc-btn">Kira (Calculate)</button>
                    </div>
                    <div id="av-res" style="margin-top: 15px; font-family: monospace; font-size: 16px;"></div>
                </div>
            </div>
        `;

        this.drawDots();
        this.bindEvents();
        this.addDisclaimer();
    }

    drawDots() {
        const createDot = (tId, x, y) => {
            const tgt = this.container.querySelector(tId);
            const dot = document.createElement('div');
            dot.className = 'av-dot';
            dot.style.left = x + '%';
            dot.style.top = y + '%';
            tgt.appendChild(dot);
        };

        // 1: High A, High P (Center clustered)
        [ [50,50], [48,52], [52,48], [49,49], [51,51] ].forEach(pos => createDot('#tgt-1', pos[0], pos[1]));
        
        // 2: Low A, High P (Off-center clustered)
        [ [20,20], [18,22], [22,18], [19,19], [21,21] ].forEach(pos => createDot('#tgt-2', pos[0], pos[1]));

        // 3: High A, Low P (Center spread)
        [ [50,50], [30,70], [70,30], [35,35], [65,65] ].forEach(pos => createDot('#tgt-3', pos[0], pos[1]));

        // 4: Low A, Low P (Off-center spread)
        [ [80,20], [60,40], [90,10], [75,35], [85,15] ].forEach(pos => createDot('#tgt-4', pos[0], pos[1]));
    }

    bindEvents() {
        const msg = this.container.querySelector('#av-msg');
        this.container.querySelectorAll('.av-card').forEach(card => {
            card.addEventListener('click', () => {
                this.container.querySelectorAll('.av-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                msg.style.display = 'block';
                msg.textContent = card.dataset.desc;
            });
        });

        this.container.querySelector('#av-calc-btn').addEventListener('click', () => {
            const t = parseFloat(this.container.querySelector('#av-true').value);
            const m = parseFloat(this.container.querySelector('#av-meas').value);
            
            if(t === 0) return;

            const absError = Math.abs(m - t);
            const relError = absError / t;
            const pctError = relError * 100;

            this.container.querySelector('#av-res').innerHTML = `
                Ralat Mutlak (Absolute Error) = | ${m} - ${t} | = <strong>${absError.toFixed(2)}</strong><br>
                Ralat Peratusan (% Error) = (${absError.toFixed(2)} / ${t}) × 100% = <strong>${pctError.toFixed(2)} %</strong>
            `;
        });
    }
}

// Export all simulators
window.MH_SIMULATORS = {
    MultimeterSim,
    OscilloscopeSim,
    SignalGenSim,
    WheatstonesSim,
    ClampMeterSim,
    AnalogMeterSim,
    AccuracyVisualizer
};
