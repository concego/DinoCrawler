function srSay(msg) {
            const current = srSlots[srIdx];
            const other = srSlots[1 - srIdx];
            other.textContent = '';
            current.textContent = msg;
            srIdx = 1 - srIdx;
        }

        const logFooter = document.getElementById('log-footer');
        const logLines = [];

        function addToLog(msg) {
            if (!msg || /^\s*\d+\s*,\s*\d+\.?\s*$/.test(String(msg))) return;
            const entry = document.createElement('div');
            entry.textContent = `> ${msg}`;
            log.appendChild(entry);
            if (log.childNodes.length > 60) log.removeChild(log.firstChild);
            log.scrollTop = log.scrollHeight;
            logLines.push(`> ${msg}`);
            if (logLines.length > 4) logLines.shift();
            logFooter.textContent = logLines.join('\n');
        }

        document.addEventListener('keydown', (e) => {
            if (document.getElementById('screen-game').classList.contains('active-screen')) {
                if (aimMode) {
                    e.preventDefault();
                    if (e.key === 'f' || e.key === 'F') { fireDirectional(0, 0); return; }
                    if (e.key === 'ArrowUp')    { fireDirectional(0, -1); return; }
                    if (e.key === 'ArrowDown')  { fireDirectional(0,  1); return; }
                    if (e.key === 'ArrowLeft')  { fireDirectional(-1, 0); return; }
                    if (e.key === 'ArrowRight') { fireDirectional( 1, 0); return; }
                    if (e.key === 'Escape') { aimMode = false; srSay(i18n[lang].aimCancel); return; }
                    return;
                }
                if (e.key === 'ArrowUp') move(0, -1);
                if (e.key === 'ArrowDown') move(0, 1);
                if (e.key === 'ArrowLeft') move(-1, 0);
                if (e.key === 'ArrowRight') move(1, 0);
                if (e.key === 't' || e.key === 'T') { e.preventDefault(); openHelp('screen-game'); return; }
                if (e.key === 's' || e.key === 'S') scan();
                if (e.key === 'f') { aimMode = true; srSay(i18n[lang].aimMode); }
                if (['1','2','3','4'].includes(e.key)) setWeapon(parseInt(e.key)-1);
                if (e.key === 'o' || e.key === 'O') { const m=msg("auto_o2", player.o2); addToLog(m); srSay(m); }
                if (e.key === 'h' || e.key === 'H') { const m=msg("auto_hp", player.hp); addToLog(m); srSay(m); }
                if (e.key === 'p' || e.key === 'P') { const m=msg("auto_parts_of_5", player.parts); addToLog(m); srSay(m); }
                if (e.key === 'c' || e.key === 'C') { const m=msg("auto_meat_of_3", player.meat); addToLog(m); srSay(m); }
            }
        });
