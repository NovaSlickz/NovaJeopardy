(function (global) {
    const navStack = [];
    let suppressNavPush = false;

    function activeScreenId() {
        const screen = document.querySelector('.screen.active');
        return screen ? screen.id : null;
    }

    function staggerChildren(container, selector, baseDelay) {
        if (!container || global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        container.querySelectorAll(selector).forEach((el, i) => {
            el.classList.add('nova-stagger-in');
            el.style.animationDelay = `${baseDelay + i * 45}ms`;
        });
    }

    function animateModalOpen(overlay) {
        if (!overlay || global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        overlay.classList.add('nova-pop-in');
        const content = overlay.querySelector('.modal-content');
        if (content) content.classList.add('nova-pop-in');
    }

    function animateModalClose(overlay, done) {
        if (!overlay || global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            if (done) done();
            return;
        }
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.style.opacity = '';
            if (done) done();
        }, 220);
    }

    function wrapNav() {
        const original = global.nav;
        if (!original || original.__novaWrapped) return;

        function wrappedNav(id) {
            const from = activeScreenId();
            if (!suppressNavPush && from && from !== id) navStack.push(from);
            const result = original(id);
            requestAnimationFrame(() => {
                const active = document.getElementById(id);
                if (active) active.classList.add('nova-pop-in');
                if (id === 'screen-lessons') staggerChildren(document.getElementById('lesson-list'), 'button', 40);
                if (id === 'screen-subjects') staggerChildren(document.querySelector('#screen-subjects .modules-body'), 'button', 30);
            });
            return result;
        }

        wrappedNav.__novaWrapped = true;
        wrappedNav.__original = original;
        global.nav = wrappedNav;
    }

    function rawNav(id) {
        const fn = global.nav && global.nav.__original ? global.nav.__original : global.nav;
        if (fn) fn(id);
    }

    global.navBack = function navBack() {
        if (navStack.length > 0) {
            const prev = navStack.pop();
            suppressNavPush = true;
            rawNav(prev);
            suppressNavPush = false;
            if (prev === 'screen-subjects' && typeof global.switchGradeTab === 'function') {
                try {
                    const tab = sessionStorage.getItem('nova_grade_tab');
                    if (tab) global.switchGradeTab(tab);
                } catch (e) {}
            }
            return;
        }

        const active = activeScreenId();
        const hubScreens = ['screen-subjects', 'screen-note', 'screen-specials', 'screen-your-lessons'];
        if (hubScreens.includes(active)) {
            suppressNavPush = true;
            rawNav('screen-start');
            suppressNavPush = false;
            return;
        }

        if (active === 'screen-lessons') {
            global.location.href = 'NovaJeopardy.html';
            return;
        }

        if (active === 'screen-teams') {
            suppressNavPush = true;
            rawNav('screen-lessons');
            suppressNavPush = false;
            return;
        }

        if (active === 'screen-custom-builder') {
            if (typeof global.openYourLessons === 'function') global.openYourLessons();
            else rawNav('screen-your-lessons');
            return;
        }

        if (active === 'screen-custom-teams' || active === 'screen-custom-order') {
            if (typeof global.openYourLessons === 'function') global.openYourLessons();
            return;
        }

        global.location.href = 'NovaJeopardy.html';
    };

    global.novaStealSelection = new Set();

    global.resetStealSelection = function resetStealSelection() {
        global.novaStealSelection.clear();
    };

    global.toggleStealTeam = function toggleStealTeam(button, teamIdx) {
        const idx = Number(teamIdx);
        if (button.classList.toggle('selected')) global.novaStealSelection.add(idx);
        else global.novaStealSelection.delete(idx);
    };

    global.buildStealOptions = function buildStealOptions(containerId, teams, currentTeamIdx) {
        const div = document.getElementById(containerId);
        if (!div) return;
        div.innerHTML = '';
        global.resetStealSelection();

        teams.forEach((team, index) => {
            if (index === currentTeamIdx) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'steal-option nova-stagger-in';
            btn.style.borderColor = team.color;
            btn.style.color = team.color;
            btn.textContent = typeof global.escapeHTML === 'function' ? team.name : team.name;
            btn.style.animationDelay = `${index * 40}ms`;
            btn.onclick = () => global.toggleStealTeam(btn, index);
            div.appendChild(btn);
        });
    };

    global.wrapNav = wrapNav;

    global.novaEnhanceModals = function novaEnhanceModals() {
        const originalOpen = global.openModal;
        if (!originalOpen || originalOpen.__novaWrapped) return;

        global.openModal = function (id) {
            originalOpen(id);
            animateModalOpen(document.getElementById(id));
        };
        global.openModal.__novaWrapped = true;
    };

    function patchSwitchGradeTab() {
        if (typeof global.switchGradeTab !== 'function' || global.switchGradeTab.__novaWrapped) return;
        const original = global.switchGradeTab;
        global.switchGradeTab = function (grade) {
            try { sessionStorage.setItem('nova_grade_tab', grade); } catch (e) {}
            return original(grade);
        };
        global.switchGradeTab.__novaWrapped = true;
    }

    function init() {
        wrapNav();
        global.novaEnhanceModals();
        patchSwitchGradeTab();

        if (typeof global.initLessons === 'function' && !global.initLessons.__novaWrapped) {
            const originalInitLessons = global.initLessons;
            global.initLessons = function () {
                originalInitLessons();
                staggerChildren(document.getElementById('lesson-list'), 'button', 40);
            };
            global.initLessons.__novaWrapped = true;
        }

        document.body.classList.add('nova-animated');

        requestAnimationFrame(() => {
            staggerChildren(document.getElementById('lesson-list'), 'button', 40);
            staggerChildren(document.getElementById('custom-lesson-list'), '.lesson-card', 40);
        });

        document.addEventListener('click', (event) => {
            const tile = event.target.closest('.tile:not(.used)');
            if (tile) tile.classList.add('nova-pop-in');
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window);
