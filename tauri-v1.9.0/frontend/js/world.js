function startGame() {
            try { return startGameImpl(); }
            catch (err) {
                console.error('Dino Crawler start failed:', err);
                let panel = document.getElementById('start-error');
                if (!panel) {
                    panel = document.createElement('p'); panel.id='start-error'; panel.setAttribute('role','alert'); panel.style.color='#ff4444';
                    document.getElementById('screen-menu').appendChild(panel);
                }
                panel.textContent = `${i18n[lang].startFailed}${err && err.message ? err.message : err}`;
                showScreen('screen-menu');
            }
        }

        function startGameImpl() {
            playSfx('confirm', 0.55);
            gameEnded = false;
            turnsPlayed = 0;
            player = { x: 1, y: 1, hp: 120, o2: 100, parts: 0, weaponIdx: 0, ammo: 8, meat: 0 };
            killCount = { V: 0, T: 0, F: 0, A: 0, '3': 0, W: 0, total: 0 };
            stunDone = false;
            initMap();
            showScreen('screen-game');
            startAmbient();
        }

        function startAmbient() {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (ambientNodes) return;

            // Protótipo: ambiente natural + música retro de tensão.
            valleyAmbience.volume = 0.30;
            valleyMusic.volume = 0.12;
            valleyAmbience.currentTime = 0;
            valleyMusic.currentTime = 0;
            rexTension.currentTime = 0;
            rexAwake = false;
            const ambiencePlay = valleyAmbience.play();
            const musicPlay = valleyMusic.play();
            if (ambiencePlay && ambiencePlay.catch) ambiencePlay.catch(() => {});
            if (musicPlay && musicPlay.catch) musicPlay.catch(() => {});
            ambientNodes = { audio: valleyAmbience, music: valleyMusic, rex: rexTension };
        }

        function startRexTension() {
            if (!ambientNodes || rexAwake) return;
            rexAwake = true;
            try { ambientNodes.music.pause(); ambientNodes.music.currentTime = 0; } catch(e) {}
            rexTension.volume = 0.20;
            rexTension.currentTime = 0;
            const tensionPlay = rexTension.play();
            if (tensionPlay && tensionPlay.catch) tensionPlay.catch(() => {});
        }

        function stopAmbient() {
            if (!ambientNodes) return;
            try { ambientNodes.audio.pause(); ambientNodes.audio.currentTime = 0; } catch(e) {}
            try { ambientNodes.music.pause(); ambientNodes.music.currentTime = 0; } catch(e) {}
            try { ambientNodes.rex.pause(); ambientNodes.rex.currentTime = 0; } catch(e) {}
            ambientNodes = null;
            rexAwake = false;
            stopBreathing();
        }


        function playSound(freq, type = 'sine', volume = 0.3, duration = 0.2, pan = 0) {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const panner = audioCtx.createStereoPanner();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gain.gain.setValueAtTime(volume, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
            
            panner.pan.setValueAtTime(pan, audioCtx.currentTime);

            osc.connect(gain);
            gain.connect(panner);
            panner.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        }

        // --- Feedback sonoro de O2 baixo ---

        function stopBreathing() {
            if(breathingTimeout) { clearTimeout(breathingTimeout); breathingTimeout = null; }
        }

        function playBreathPulse() {
            // Uma inalação curta (sine subindo) + exalação (sine descendo)
            if(!audioCtx) return;
            const t = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.linearRampToValueAtTime(180, t + 0.25);
            osc.frequency.linearRampToValueAtTime(150, t + 0.55);
            gain.gain.setValueAtTime(0.0, t);
            gain.gain.linearRampToValueAtTime(0.18, t + 0.1);
            gain.gain.linearRampToValueAtTime(0.12, t + 0.3);
            gain.gain.linearRampToValueAtTime(0.0, t + 0.55);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.6);
        }

        function scheduleBreathing() {
            stopBreathing();
            if(player.o2 > 10) return;
            playBreathPulse();
            // Intervalo diminui com o O2: de 2s (o2=10) até 0.9s (o2=1)
            const interval = Math.max(900, 200 * player.o2);
            breathingTimeout = setTimeout(() => {
                if(player.o2 > 0 && player.hp > 0) scheduleBreathing();
            }, interval);
        }

        // Distorção do sonar quando O2 ≤ 20: toca um chirp breve e instável
        function playO2Warning() {
            if(!audioCtx) return;
            const t = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            // Frequência oscila irregularmente — simula o sonar falhando
            osc.frequency.setValueAtTime(880, t);
            osc.frequency.linearRampToValueAtTime(620 + Math.random() * 200, t + 0.12);
            osc.frequency.linearRampToValueAtTime(880, t + 0.22);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.25);
        }

        function initMap() {
            map = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill('.'));
            dinos = [];
            corpses = [];
            map[0][0] = 'M';
            for(let i=0; i<5; i++) {
                let rx, ry;
                do { rx = Math.floor(Math.random()*18)+1; ry = Math.floor(Math.random()*18)+1; } while(map[ry][rx] !== '.');
                map[ry][rx] = 'P';
            }
            for(let i=0; i<5; i++) {
                let rx, ry;
                do { rx = Math.floor(Math.random()*18)+1; ry = Math.floor(Math.random()*18)+1; } while(map[ry][rx] !== '.');
                map[ry][rx] = '*';
            }
            for(let i=0; i<15; i++) {
                let rx, ry;
                do { rx = Math.floor(Math.random()*18)+1; ry = Math.floor(Math.random()*18)+1; } while(map[ry][rx] !== '.');
                map[ry][rx] = '#';
            }
            // Spawn inicial: 1V + 1A + 1'3' + 1W
            let rx, ry;
            rx = Math.floor(Math.random()*15)+4; ry = Math.floor(Math.random()*15)+4;
            if(map[ry][rx] === '.') dinos.push({x: rx, y: ry, type: 'V', hp: 30, stunned: 0, eatingTurns: 0});
            do { rx = Math.floor(Math.random()*16)+2; ry = Math.floor(Math.random()*16)+2; } while(map[ry][rx] !== '.');
            dinos.push({x: rx, y: ry, type: 'A', hp: 80, stunned: 0, eatingTurns: 0, slowTick: 0, charged: false});
            do { rx = Math.floor(Math.random()*16)+2; ry = Math.floor(Math.random()*16)+2; } while(map[ry][rx] !== '.');
            dinos.push({x: rx, y: ry, type: '3', hp: 60, stunned: 0, eatingTurns: 0, provoked: false});
            do { rx = Math.floor(Math.random()*16)+2; ry = Math.floor(Math.random()*16)+2; } while(map[ry][rx] !== '.');
            dinos.push({x: rx, y: ry, type: 'W', hp: 25, stunned: 0, eatingTurns: 0});
            laserAmmo = 5; laserCooldown = 0; aimMode = false; scanAmmo = 3; scanCooldown = 0; fires = [];
            gameEnded = false;
            updateWeaponButtons();
            log.innerHTML = '';
            logLines.length = 0;
            logFooter.textContent = '';
            draw();
        }

        function spawnTRex() {
            addToLog(i18n[lang].roarRex);
            startRexTension();
            playSound(60, 'sawtooth', 1.5, 0.5);
            let corners = [[18, 18], [18, 0], [0, 18]];
            let pick = corners[Math.floor(Math.random() * corners.length)];
            dinos.push({x: pick[0], y: pick[1], type: 'T', hp: 120, eatingTurns: 0});
            rexRoarTimer = 8 + Math.floor(Math.random() * 5); // primeiro rugido em 8~12 turnos
            draw();
        }

        function triggerRexRoar() {
            startRexTension();
            addToLog(i18n[lang].rexRoar);
            // Rugido grave longo
            playSound(45, 'sawtooth', 1.2, 0.8);
            setTimeout(() => playSound(38, 'sawtooth', 0.8, 0.6), 300);

            // Spawna 2~3 dinos em fuga em bordas aleatórias — pode ser qualquer herbívoro do vale
            const count = 2 + Math.floor(Math.random() * 2);
            for(let i = 0; i < count; i++) {
                // Escolhe uma borda de entrada
                const side = Math.floor(Math.random() * 4);
                let sx, sy, dirX, dirY;
                if(side === 0)      { sx = Math.floor(Math.random() * GRID_SIZE); sy = 0;  dirX = 0;  dirY = 1; }  // norte → sul
                else if(side === 1) { sx = Math.floor(Math.random() * GRID_SIZE); sy = GRID_SIZE-1; dirX = 0; dirY = -1; } // sul → norte
                else if(side === 2) { sx = 0; sy = Math.floor(Math.random() * GRID_SIZE); dirX = 1;  dirY = 0; }  // oeste → leste
                else                { sx = GRID_SIZE-1; sy = Math.floor(Math.random() * GRID_SIZE); dirX = -1; dirY = 0; } // leste → oeste
                const fleeTypes = ['F', 'A', '3', 'W'];
                const ftype = fleeTypes[Math.floor(Math.random() * fleeTypes.length)];
                const fhp = ftype === 'A' ? 80 : ftype === '3' ? 60 : ftype === 'W' ? 25 : 20;
                dinos.push({ x: sx, y: sy, type: ftype, hp: fhp, stunned: 0, eatingTurns: 0, dirX, dirY, fleeing: true, slowTick: 0, provoked: false });
            }

            // T-Rex ataca dinos adjacentes (raiva — ataca tudo)
            const rex = dinos.find(d => d.type === 'T');
            if(rex) {
                const adjacent = dinos.filter(d => d !== rex && Math.abs(d.x - rex.x) + Math.abs(d.y - rex.y) <= 1);
                adjacent.forEach(target => {
                    const dmg = 40;
                    target.hp -= dmg;
                    addToLog(i18n[lang].rexAttackDino.replace('{target}', i18n[lang].names[target.type]));
                    playSound(90, 'sawtooth', 0.5, 0.3);
                    if(target.hp <= 0) {
                        corpses.push({ x: target.x, y: target.y });
                        dinos.splice(dinos.indexOf(target), 1);
                    }
                });
            }

            rexRoarTimer = 8 + Math.floor(Math.random() * 6); // próximo rugido em 8~13 turnos
        }

        function spawnNewDino() {
            let rx = Math.floor(Math.random() * GRID_SIZE);
            let ry = Math.floor(Math.random() * GRID_SIZE);
            const hasTRex = dinos.some(d => d.type === 'T');
            const canSpawnTRex = player.parts >= 5 && !hasTRex;
            
            if(Math.abs(rx - player.x) + Math.abs(ry - player.y) > 10 && map[ry][rx] === '.' && (rx !== player.x || ry !== player.y) && (rx !== 0 || ry !== 0)) {
                if(!dinos.some(d => d.x === rx && d.y === ry) && !corpses.some(c => c.x === rx && c.y === ry)) {
                    // Impede spawn de dinos fantasmas em cima de cadáveres
                    let type = (canSpawnTRex && Math.random() > 0.8) ? 'T' : 'V';
                    if (type === 'T' && (!canSpawnTRex)) type = 'V';
                    dinos.push({x: rx, y: ry, type: type, hp: type === 'T' ? 100 : 30, eatingTurns: 0});
                    addToLog(type === 'T' ? i18n[lang].roarRex : i18n[lang].roarVelo);
                    playSound(type === 'T' ? 55 : 220, 'sawtooth', 0.4, 0.6);
                    if (type === 'T') startRexTension();
                }
            }
        }

        function draw() {
            container.innerHTML = '';
            for (let y = 0; y < GRID_SIZE; y++) {
                for (let x = 0; x < GRID_SIZE; x++) {
                    const cell = document.createElement('div');
                    cell.className = 'cell';
                    if (x === player.x && y === player.y) {
                        cell.textContent = '@';
                        cell.classList.add('player');
                    } else {
                        const dino = dinos.find(d => d.x === x && d.y === y);
                        const corpse = corpses.find(c => c.x === x && c.y === y);
                        if (dino) {
                            cell.textContent = dino.type;
                            if (dino.type === 'A') cell.classList.add('ankylosaur');
                            else if (dino.type === '3') cell.classList.add('triceratops');
                            else if (dino.type === 'W') cell.classList.add('parasaur');
                        }
                        else if (fires.some(f=>f.x===x&&f.y===y)) { cell.textContent='~'; cell.classList.add('fire'); }
                        else if (corpse) cell.textContent = 'X';
                        else {
                            cell.textContent = map[y][x];
                            if (map[y][x] === 'P') cell.classList.add('part');
                            if (map[y][x] === '*') cell.classList.add('air');
                            if (map[y][x] === 'M') cell.style.color = '#ff00ff'; 
                        }
                    }
                    container.appendChild(cell);
                }
            }
            document.getElementById('hp').textContent = player.hp;
            document.getElementById('o2').textContent = player.o2;
            document.getElementById('parts').textContent = player.parts;
            document.getElementById('ammo').textContent = player.ammo;
            updateWeaponButtons();
            const meatEl = document.getElementById('meat'); if(meatEl) meatEl.textContent = player.meat;
            const pos = document.getElementById('position');
            if (pos) pos.textContent = `${player.x}, ${player.y}`;
            const hp = document.getElementById('hp'), o2 = document.getElementById('o2');
            hp.classList.toggle('critical', player.hp < 30);
            hp.classList.toggle('warning', player.hp >= 30 && player.hp < 50);
            o2.classList.toggle('critical', player.o2 < 30);
            o2.classList.toggle('warning', player.o2 >= 30 && player.o2 < 50);
        }
