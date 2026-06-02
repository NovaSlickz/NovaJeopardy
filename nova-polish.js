(function () {
    const TIMER_MIN = 30;
    const TIMER_MAX = 120;
    const DEFAULT_TIMER = 90;

    function clampTimer(value) {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed)) return DEFAULT_TIMER;
        return Math.min(TIMER_MAX, Math.max(TIMER_MIN, parsed));
    }

    function normalizeStoredSettings() {
        try {
            const timer = clampTimer(localStorage.getItem('nova_timer') || DEFAULT_TIMER);
            localStorage.setItem('nova_timer', String(timer));

            const audio = localStorage.getItem('nova_audio');
            if (audio !== 'on' && audio !== 'off') localStorage.setItem('nova_audio', 'on');

            const score = localStorage.getItem('nova_score');
            if (score !== 'add' && score !== 'hard') localStorage.setItem('nova_score', 'add');
        } catch (error) {}
    }

    function ready(callback) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', callback, { once: true });
        } else {
            callback();
        }
    }

    function polishLessonScreen() {
        const screen = document.getElementById('screen-lessons');
        const list = document.getElementById('lesson-list');
        if (!screen || !list) return;

        screen.classList.add('lesson-screen');
        list.querySelectorAll('button').forEach((button) => {
            button.classList.add('lesson-option');
        });

        screen.querySelectorAll('button.gold, button.gold-btn').forEach((button) => {
            button.classList.add('featured-lesson');
        });
    }

    function updateSettingsPreview() {
        const timerInput = document.getElementById('cfg-timer');
        const audioInput = document.getElementById('cfg-audio');
        const scoreInput = document.getElementById('cfg-score');
        const preview = document.getElementById('settings-preview');
        if (!timerInput || !audioInput || !scoreInput || !preview) return;

        const timer = clampTimer(timerInput.value);
        const audio = audioInput.value === 'off' ? 'Sound off' : 'Sound on';
        const scoring = scoreInput.value === 'hard' ? 'Add/subtract scoring' : 'Add-only scoring';
        preview.textContent = `${timer} sec timer | ${audio} | ${scoring}`;
    }

    function bindSettingsPreview() {
        ['cfg-timer', 'cfg-audio', 'cfg-score'].forEach((id) => {
            const input = document.getElementById(id);
            if (!input || input.dataset.novaPreviewBound) return;
            input.dataset.novaPreviewBound = 'true';
            input.addEventListener('input', updateSettingsPreview);
            input.addEventListener('change', updateSettingsPreview);
        });
        updateSettingsPreview();
    }

    function polishGeneratedControls() {
        document.querySelectorAll('#steal-options button, #custom-steal-options button').forEach((button) => {
            button.classList.add('compact-action');
        });
    }

    normalizeStoredSettings();

    ready(() => {
        document.body.classList.add('nova-polished');
        bindSettingsPreview();
        window.addEventListener('load', () => {
            requestAnimationFrame(() => {
                polishLessonScreen();
                polishGeneratedControls();
            });
        });
    });

    window.novaPolish = {
        clampTimer,
        updateSettingsPreview,
        bindSettingsPreview,
        polishLessonScreen,
        polishGeneratedControls
    };
})();
