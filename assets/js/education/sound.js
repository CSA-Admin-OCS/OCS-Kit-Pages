// The sound toggle: a soft, low ambient pad made with the Web Audio API (no audio files). Off until you ask for it, because
// browsers do not play sound before a click.
export function initSound(root) {
    const button = root.querySelector('[data-sound]');
    if (!button) return;
    const label = button.querySelector('span');
    const icon = button.querySelector('use');
    let audio = null;
    let on = false;

    const build = () => {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return null;
        const ctx = new Context();
        const master = ctx.createGain();
        master.gain.value = 0;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 700;
        filter.connect(master);
        master.connect(ctx.destination);
        [55, 82.41, 110, 164.81].forEach((hz, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = hz;
            osc.detune.value = (i - 1.5) * 4;
            gain.gain.value = 0.22 / (i + 1);
            lfo.frequency.value = 0.05 + i * 0.03;
            lfoGain.gain.value = 0.08;
            lfo.connect(lfoGain);
            lfoGain.connect(gain.gain);
            osc.connect(gain);
            gain.connect(filter);
            osc.start();
            lfo.start();
        });
        return { ctx, master };
    };

    const show = () => {
        button.setAttribute('aria-pressed', String(on));
        label.textContent = on ? 'Disable sound' : 'Enable sound';
        if (icon) icon.setAttribute('href', on ? '#edu-i-sound' : '#edu-i-mute');
    };

    button.addEventListener('click', async () => {
        on = !on;
        if (on) {
            audio = audio || build();
            if (!audio) { on = false; show(); return; }
            await audio.ctx.resume();
            audio.master.gain.setTargetAtTime(0.06, audio.ctx.currentTime, 0.6);
        } else if (audio) {
            audio.master.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.3);
            setTimeout(() => { if (!on) audio.ctx.suspend(); }, 1200);
        }
        show();
    });
    show();
}
