function startMenuMusic() {
            menuMusic.volume = 0.16;
            const promise = menuMusic.play();
            if (promise && promise.catch) promise.catch(() => {});
        }

        function stopMenuMusic() {
            try { menuMusic.pause(); menuMusic.currentTime = 0; } catch(e) {}
        }

        function showScreen(id) {
            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active-screen'));
            document.getElementById(id).classList.add('active-screen');
            if (id === 'screen-menu') startMenuMusic();
            if (id === 'screen-game') stopMenuMusic();
        }

        function openHelp(returnScreen) {
            playSfx('open', 0.45);
            helpReturnScreen = returnScreen || 'screen-menu';
            showScreen('screen-help');
        }

        function closeHelp() {
            playSfx('back', 0.75);
            showScreen(helpReturnScreen || 'screen-menu');
        }

        function openHowTo(returnScreen) {
            playSfx('open', 0.45);
            howToReturnScreen = returnScreen || 'screen-menu';
            showScreen('screen-how-to');
        }

        function closeHowTo() {
            playSfx('back', 0.75);
            showScreen(howToReturnScreen || 'screen-menu');
        }

        function openMapLegend(returnScreen) {
            playSfx('open', 0.45);
            legendReturnScreen = returnScreen || 'screen-help';
            showScreen('screen-map-legend');
        }

        function closeMapLegend() {
            playSfx('back', 0.75);
            showScreen(legendReturnScreen || 'screen-help');
        }

        function updateGalleryAvailability() {
            const button = document.getElementById('btn-gallery');
            if (!button) return;
            const available = unlockedCards.size > 0;
            button.hidden = !available;
            button.disabled = !available;
        }

        function setLang(l) {
            lang = l;
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const t = i18n[lang];
            document.documentElement.lang = i18n[lang].locale;
            document.getElementById('btn-start').textContent = t.start;
            document.getElementById('how-to-title').textContent = t.howTo;
            document.getElementById('how-to-content').innerHTML = `<p>${t.howToText}</p>`;
            document.getElementById('btn-how-to-back').textContent = t.back;
            document.getElementById('help-title').textContent = t.help;
            document.getElementById('help-intro').innerHTML = `<p>${t.helpIntro}</p>`;
            document.getElementById('btn-help').textContent = t.help;
            document.getElementById('btn-game-help').textContent = t.help;
            document.getElementById('btn-help-how-to').textContent = t.howTo;
            document.getElementById('btn-help-legend').textContent = t.mapLegend;
            document.getElementById('btn-help-back').textContent = t.back;
            document.getElementById('legend-title').textContent = t.mapLegend;
            document.getElementById('legend-content').innerHTML = `<p>${t.legendText}</p>`;
            document.getElementById('btn-legend-back').textContent = t.back;
            document.getElementById('btn-lore').textContent = t.lore;
            document.getElementById('btn-credits').textContent = t.credits;
            document.getElementById('btn-back-lang').textContent = t.changeLang;
            document.getElementById('lore-title').textContent = t.lore;
            document.getElementById('lore-content').innerHTML = `<p>${t.loreText}</p>`;
            document.getElementById('btn-lore-back').textContent = t.back;
            document.getElementById('credits-title').textContent = t.credits;
            document.getElementById('credits-content').innerHTML = t.creditsText;
            document.getElementById('btn-credits-back').textContent = t.back;

            // Textos fixos da interface de jogo
            document.getElementById('status-title-label').textContent = t.status;
            document.getElementById('map-title-label').textContent = t.map;
            document.getElementById('controls-title-label').textContent = t.controls;
            document.getElementById('weapons-title-label').textContent = t.weapons;
            document.getElementById('log-title-label').textContent = t.log;
            document.getElementById('hp-label').textContent = t.hp + ':';
            document.getElementById('position-label').textContent = i18n[lang].position;
            document.getElementById('o2-label').textContent = t.o2 + ':';
            document.getElementById('parts-label').textContent = t.partsIcon;
            document.getElementById('ammo-label').textContent = t.ammoIcon;
            document.getElementById('meat-label').textContent = t.meatIcon;
            document.getElementById('end-title').textContent = i18n[lang].endVictory;
            document.getElementById('btn-scan').innerHTML = `${t.scan} (<span id="scan-ammo">${scanAmmo}</span>)`;
            document.getElementById('btn-fire').textContent = `${t.fire} (F)`;
            updateWeaponButtons();
            document.getElementById('log').setAttribute('aria-label', t.logLabel);
            document.getElementById('btn-game-help').textContent = t.help;
            document.getElementById('btn-fire').textContent = `${t.fire} (F)`;
            updateWeaponButtons();
            document.getElementById('btn-end-menu').textContent = i18n[lang].backMenu;

            // Tradução dos controles de acessibilidade
            document.getElementById('btn-up').textContent = i18n[lang].northButton;
            document.getElementById('btn-down').textContent = i18n[lang].southButton;
            document.getElementById('btn-left').textContent = i18n[lang].westButton;
            document.getElementById('btn-right').textContent = i18n[lang].eastButton;
            updateGalleryLang();
            updateGalleryAvailability();
            showScreen('screen-menu');
        }

        function finishGame(victory) {
            if (gameEnded) return;
            gameEnded = true;
            stopAmbient();
            stopBreathing();
            aimMode = false;
            const title = document.getElementById('end-title');
            const message = document.getElementById('end-message');
            const summary = document.getElementById('end-summary');
            title.className = victory ? 'victory' : 'defeat';
            title.textContent = victory ? (i18n[lang].endVictory) : (i18n[lang].endDefeat);
            message.textContent = victory ? i18n[lang].win : i18n[lang].gameOver;
            summary.innerHTML = msg("auto_div_turns_div_div_parts", turnsPlayed, player.parts, Math.max(0,player.hp));
            document.getElementById('btn-end-menu').textContent = i18n[lang].backMenu;
            playSfx(victory ? 'machineOn' : 'confirm', 0.8);
            showScreen('screen-end');
            srSay(`${title.textContent}. ${summary.textContent}`);
        }
