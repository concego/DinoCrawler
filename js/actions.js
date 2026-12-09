function move(dx, dy) {
            const nx = player.x + dx; const ny = player.y + dy;
            if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
                if(map[ny][nx] === '#') {
                    addToLog(i18n[lang].bushBlock);
                    srSay(msg("auto_blocked_bush"));
                    playSound(150, 'square', 0.2);
                    return;
                }
                player.x = nx; player.y = ny;
                turnsPlayed++;
                player.o2--;
                if(player.ammo < 8) player.ammo++;
                // Recarga do laser: +1 tiro a cada 2 turnos de cooldown
                if(laserCooldown > 0) { laserCooldown--; if(laserCooldown === 0 && laserAmmo < 5) { laserAmmo++; updateWeaponButtons(); } }
                if(scanCooldown > 0) { scanCooldown--; if(scanCooldown === 0 && scanAmmo < 3) { scanAmmo++; document.getElementById('scan-ammo').textContent = scanAmmo; } }
                // Fogueiras: decrementar e apagar
                fires = fires.filter(f => {
                    f.turns--;
                    if(f.turns <= 0){ addToLog(i18n[lang].fireOut); srSay(i18n[lang].fireOut); playFireOut(); return false; }
                    return true;
                });
                let logMsg = "";
                let srParts = [];

                if(player.o2 <= 0) { player.hp -= 5; player.o2 = 0; logMsg += (logMsg ? " " : "") + "O2!"; playSound(100, 'sawtooth'); }
                // Feedback sonoro progressivo de O2 baixo
                if(player.o2 <= 20 && player.o2 > 10) playO2Warning();
                if(player.o2 <= 10 && player.o2 > 0) scheduleBreathing();

                if(map[player.y][player.x] === 'P') {
                    player.parts++; map[player.y][player.x] = '.'; logMsg += (logMsg ? " " : "") + i18n[lang].partFound;
                    srParts.push(msg("auto_part_collected_of_5", player.parts));
                    playSound(1200, 'sine', 0.4); if(player.parts === 5) spawnTRex();
                }
                if(map[player.y][player.x] === 'M') {
                    if(player.parts >= 5) {
                        unlockCard('escape');
                        if(player.o2 <= 10) unlockCard('countdown');
                        addToLog('★ ' + (msg("auto_card_unlocked_dr_aris_the")));
                        if(player.o2 <= 10) addToLog('★ ' + (msg("auto_card_unlocked_countdown")));
                        addToLog(i18n[lang].win); if (!playSfx('machineOn', 0.8)) playSound(1500, 'triangle', 1.0, 0.4);
                        srSay(msg("auto_victory_machine_activated"));
                        finishGame(true); return;
                    } else {
                        logMsg += (logMsg ? " " : "") + i18n[lang].machineMissing;
                        srParts.push(msg("auto_time_machine_parts_missing", 5 - player.parts));
                        if (!playSfx('machineMissing', 0.55, 0.5)) playSound(523.25, 'sine', 0.5, 0.3);
                        if(!unlockedCards.has('stubborn')) {
                            unlockCard('stubborn');
                            addToLog('★ ' + (msg("auto_card_unlocked_stubborn")));
                        }
                    }
                }
                if(map[player.y][player.x] === '*') {
                    player.o2 = Math.min(100, player.o2 + 50); logMsg += (logMsg ? " " : "") + i18n[lang].o2Found;
                    srParts.push(msg("auto_oxygen_recharged"));
                    playSound(600, 'triangle', 0.5);
                }
                // Fogueira adjacente: cozinha carne crua e auto-consome se HP < 100
                if(player.meat > 0) {
                    const nearFire = fires.some(f => Math.abs(f.x - player.x) + Math.abs(f.y - player.y) <= 1);
                    if(nearFire) {
                        addToLog(i18n[lang].meatCooked); srParts.push(i18n[lang].meatCooked);
                        playSound(440, 'triangle', 0.3, 0.4);
                        // auto-consome enquanto tiver carne e HP < 100
                        while(player.meat > 0 && player.hp < 100) {
                            player.meat--;
                            player.hp = Math.min(120, player.hp + 20);
                            addToLog(i18n[lang].meatEaten); srParts.push(i18n[lang].meatEaten);
                            playSound(600, 'sine', 0.3, 0.2);
                        }
                        if(player.hp >= 100) { addToLog(i18n[lang].meatFull); }
                    }
                }

                // Alerta de HP/O2 crítico para leitor de tela
                if(player.hp <= 30) srParts.push(msg("auto_critical_hp", player.hp));
                else if(player.o2 <= 10) srParts.push(msg("auto_critical_o2", player.o2));

                // O que há nas células adjacentes (raio 1) para o leitor de tela
                const adjNames = [];
                const dinoNames = i18n[lang].names;
                for(const [adx, ady] of [[-1,0],[1,0],[0,-1],[0,1]]) {
                    const ax = player.x + adx; const ay = player.y + ady;
                    if(ax < 0 || ax >= GRID_SIZE || ay < 0 || ay >= GRID_SIZE) continue;
                    const adjDino = dinos.find(d => d.x === ax && d.y === ay);
                    if(adjDino) adjNames.push(dinoNames[adjDino.type] || adjDino.type);
                    else if(map[ay][ax] === 'P') adjNames.push(msg("auto_part"));
                    else if(map[ay][ax] === 'M') adjNames.push(msg("auto_time_machine"));
                    else if(map[ay][ax] === '*') adjNames.push(msg("auto_o2_canister"));
                    else if(map[ay][ax] === '#') adjNames.push(msg("auto_bush"));
                    else if(fires.some(f => f.x === ax && f.y === ay)) adjNames.push(i18n[lang].object_fire);
                    else if(corpses.some(co => co.x === ax && co.y === ay)) adjNames.push(msg("auto_corpse"));
                }
                if(adjNames.length > 0) srParts.push((msg("auto_nearby")) + adjNames.join(', ') + '.');

                const dirLabel = (function() {
                    if(dx === 0 && dy === -1) return msg("auto_north");
                    if(dx === 0 && dy ===  1) return msg("auto_south");
                    if(dx === -1 && dy === 0) return msg("auto_west");
                    if(dx ===  1 && dy === 0) return msg("auto_east");
                    return '';
                })();
                const positionAnnouncement = `${player.x}, ${player.y}.`;
                srSay([positionAnnouncement].concat(srParts).filter(Boolean).join('. '));

                if (logMsg) addToLog(logMsg);
                playEnvironmentSonar();
                moveDinos();
                let spawnChance = 0.02 + (player.parts * 0.008);
                if(dinos.length < 6 && Math.random() < spawnChance) spawnNewDino();
                draw();
            }
        }

        function moveDinos() {
            const px = player.x; const py = player.y;

            // Tick do rugido do T-Rex
            if(dinos.some(d => d.type === 'T')) {
                rexRoarTimer--;
                if(rexRoarTimer <= 0) triggerRexRoar();
            }

            // Remove dinos em fuga que saíram do mapa
            for(let i = dinos.length - 1; i >= 0; i--) {
                const d = dinos[i];
                if(d.fleeing && (d.x < 0 || d.x >= GRID_SIZE || d.y < 0 || d.y >= GRID_SIZE)) {
                    dinos.splice(i, 1);
                }
            }

            dinos.forEach(d => {
                if(d.stunned > 0) { d.stunned--; return; }

                // Dino em fuga (qualquer tipo): corre em linha reta
                if(d.fleeing) {
                    d.x += d.dirX; d.y += d.dirY;
                    if(d.x === px && d.y === py) {
                        const dmg = d.type === 'A' ? 20 : d.type === '3' ? 15 : 8;
                        player.hp -= dmg;
                        addToLog(i18n[lang].stampede.replace('{dmg}', dmg)); srSay(i18n[lang].stampede.replace('{dmg}', dmg) + ' HP: ' + player.hp + '.');
                        playSound(200, 'sawtooth', 0.5, 0.3);
                        if(player.hp <= 0) { player.hp = 0; addToLog(i18n[lang].gameOver); finishGame(false); }
                    }
                    return;
                }

                // --- Anquilossauro ---
                if(d.type === 'A') {
                    d.slowTick = (d.slowTick || 0) + 1;
                    if(d.slowTick % 2 !== 0) return; // move 1 a cada 2 turnos
                    const distA = Math.abs(px - d.x) + Math.abs(py - d.y);
                    if(distA <= 1) {
                        // Ataque de cauda: empurra o jogador 2 células
                        const pushDx = Math.sign(px - d.x); const pushDy = Math.sign(py - d.y);
                        player.x = Math.max(0, Math.min(GRID_SIZE-1, px + pushDx * 1));
                        player.y = Math.max(0, Math.min(GRID_SIZE-1, py + pushDy * 1));
                        player.hp -= 10;
                        addToLog(i18n[lang].ankyloBounce); srSay(i18n[lang].ankyloBounce + ' HP: ' + player.hp + '.');
                        playSound(80, 'sawtooth', 0.5, 0.4);
                        if(player.hp <= 0) { player.hp = 0; addToLog(i18n[lang].gameOver); finishGame(false); }
                    } else if(distA <= 6) {
                        let adx = px - d.x; let ady = py - d.y;
                        if(Math.abs(adx) > Math.abs(ady)) d.x += adx > 0 ? 1 : -1; else d.y += ady > 0 ? 1 : -1;
                    }
                    d.x = Math.max(0, Math.min(GRID_SIZE-1, d.x)); d.y = Math.max(0, Math.min(GRID_SIZE-1, d.y));
                    return;
                }

                // --- Triceratops ---
                if(d.type === '3') {
                    if(d.provoked) {
                        // Carrega direto em linha reta até o jogador
                        const distT = Math.abs(px - d.x) + Math.abs(py - d.y);
                        if(distT <= 1) {
                            player.hp -= 20;
                            addToLog(i18n[lang].triCharge); srSay(i18n[lang].triCharge + ' HP: ' + player.hp + '.');
                            playSound(100, 'sawtooth', 0.6, 0.4);
                            d.provoked = false;
                            if(player.hp <= 0) { player.hp = 0; addToLog(i18n[lang].gameOver); finishGame(false); }
                        } else {
                            // Move 2 células em direção ao player
                            for(let m = 0; m < 2; m++) {
                                let tdx = px - d.x; let tdy = py - d.y;
                                if(Math.abs(tdx) > Math.abs(tdy)) d.x += tdx > 0 ? 1 : -1; else d.y += tdy > 0 ? 1 : -1;
                                d.x = Math.max(0, Math.min(GRID_SIZE-1, d.x)); d.y = Math.max(0, Math.min(GRID_SIZE-1, d.y));
                            }
                        }
                    }
                    // Neutro: fica parado
                    return;
                }

                // --- Parasaurolofo ---
                if(d.type === 'W') {
                    const distW = Math.abs(px - d.x) + Math.abs(py - d.y);
                    if(distW <= 4) {
                        // Vocaliza e alerta dinos no raio 6
                        addToLog(i18n[lang].paraVocal); srSay(i18n[lang].paraVocal);
                        playSound(440, 'sine', 0.4, 0.6);
                        dinos.forEach(other => {
                            if(other !== d && other.type !== 'W' && other.type !== 'T') {
                                const od = Math.abs(other.x - d.x) + Math.abs(other.y - d.y);
                                if(od <= 6) other.chaseOverride = true;
                            }
                        });
                        // Foge do jogador
                        let wdx = d.x - px; let wdy = d.y - py;
                        if(Math.abs(wdx) > Math.abs(wdy)) d.x += wdx > 0 ? 1 : -1; else d.y += wdy > 0 ? 1 : -1;
                        d.x = Math.max(0, Math.min(GRID_SIZE-1, d.x)); d.y = Math.max(0, Math.min(GRID_SIZE-1, d.y));
                    }
                    return;
                }

                if(d.eatingTurns > 0) {
                    d.eatingTurns--;
                    if(d.eatingTurns === 0) {
                        const eaten = corpses.findIndex(c => c.x === d.x && c.y === d.y);
                        if(eaten !== -1) corpses.splice(eaten, 1);
                    }
                    return;
                }

                // T-Rex ataca dinos adjacentes (V ou F) antes de perseguir player
                if(d.type === 'T') {
                    const prey = dinos.find(other => other !== d && Math.abs(other.x - d.x) + Math.abs(other.y - d.y) <= 1);
                    if(prey) {
                        const dmg = 40; prey.hp -= dmg;
                        addToLog(i18n[lang].rexAttackDino.replace('{target}', i18n[lang].names[prey.type]));
                        playSound(90, 'sawtooth', 0.5, 0.3);
                        if(prey.hp <= 0) { corpses.push({ x: prey.x, y: prey.y }); dinos.splice(dinos.indexOf(prey), 1); }
                        return;
                    }
                }

                let corpseIdx = corpses.findIndex(c => Math.abs(c.x - d.x) <= 1 && Math.abs(c.y - d.y) <= 1);
                if(corpseIdx !== -1) {
                    d.eatingTurns = d.type === 'T' ? 3 : 5; const corpse = corpses[corpseIdx]; d.x = corpse.x; d.y = corpse.y;
                    addToLog(`${i18n[lang].names[d.type]} ${i18n[lang].eating}`);
                    playSound(100, 'square', 0.8, 0.3); return;
                }
                // Foge de fogueira adjacente
                const nearFire = fires.some(f => Math.abs(f.x-d.x)<=2 && Math.abs(f.y-d.y)<=2);
                if(nearFire) {
                    addToLog(i18n[lang].fireScared); srSay(i18n[lang].fireScared);
                    // Afasta do fogo: move na direção oposta
                    const nearestFire = fires.reduce((a,b)=>{
                        const da=Math.abs(a.x-d.x)+Math.abs(a.y-d.y);
                        const db=Math.abs(b.x-d.x)+Math.abs(b.y-d.y);
                        return da<db?a:b;
                    });
                    const fx=d.x-nearestFire.x, fy=d.y-nearestFire.y;
                    const nx2=d.x+(fx!==0?Math.sign(fx):0), ny2=d.y+(fy!==0?Math.sign(fy):0);
                    if(nx2>=0&&nx2<GRID_SIZE&&ny2>=0&&ny2<GRID_SIZE&&map[ny2][nx2]!=='#'&&!dinos.some(o=>o!==d&&o.x===nx2&&o.y===ny2)){
                        d.x=nx2; d.y=ny2;
                    }
                    return;
                }
                let dx = px - d.x; let dy = py - d.y; let dist = Math.abs(dx) + Math.abs(dy);
                let chaseDist = d.type === 'T' ? 25 : 10;
                if(d.chaseOverride) { chaseDist = 25; d.chaseOverride = false; }
                if(dist <= chaseDist && dist > 0) {
                    const distBefore = dist;
                    let moves = d.type === 'T' ? 2 : 1;
                    for(let m=0; m < moves; m++) {
                        let curDx = px - d.x; let curDy = py - d.y;
                        if(Math.abs(curDx) > Math.abs(curDy)) d.x += curDx > 0 ? 1 : -1; else d.y += curDy > 0 ? 1 : -1;
                        if(d.x === px && d.y === py) {
                            let dmg = d.type === 'T' ? 25 : 8; player.hp -= dmg;
                            addToLog(`${i18n[lang].attack} ${i18n[lang].names[d.type]}! -${dmg} HP.`);
                            playSound(80, 'sawtooth', 0.5, 0.4); break;
                        }
                    }
                    // Alerta sonoro: toca quando o dino avança na direção do player
                    const distAfter = Math.abs(px - d.x) + Math.abs(py - d.y);
                    if(distAfter < distBefore && distAfter > 0) {
                        const pan = Math.max(-1, Math.min(1, (d.x - px) / 5));
                        if(d.type === 'T') {
                            // T-Rex: pulso grave audível a qualquer distância
                            playSound(55, 'sawtooth', Math.max(0.08, 0.35 - distAfter * 0.01), 0.08, pan);
                        } else if(distAfter <= 5) {
                            // Velo: clique seco só quando perto (≤5) pra não saturar
                            playSound(180, 'square', Math.max(0.05, 0.22 - distAfter * 0.03), 0.06, pan);
                        }
                    }
                } else {
                    let r = Math.random();
                    if(r < 0.25) d.x++; else if(r < 0.5) d.x--; else if(r < 0.75) d.y++; else d.y--;
                }
                d.x = Math.max(0, Math.min(GRID_SIZE-1, d.x)); d.y = Math.max(0, Math.min(GRID_SIZE-1, d.y));
            });
            if(player.hp <= 0 && !gameEnded) {
                player.hp = 0; addToLog(i18n[lang].gameOver); srSay(i18n[lang].gameOver); playSound(50, 'sawtooth', 2.0, 0.5);
                finishGame(false);
            }

            // Briga por cadáver: 2 dinos comendo na mesma célula se atacam
            const eating = dinos.filter(d => d.eatingTurns > 0);
            for(let i = 0; i < eating.length; i++) {
                for(let j = i + 1; j < eating.length; j++) {
                    const a = eating[i]; const b = eating[j];
                    if(a.x === b.x && a.y === b.y) {
                        const nameA = i18n[lang].names[a.type]; const nameB = i18n[lang].names[b.type];
                        addToLog(i18n[lang].fighting.replace('{a}', nameA).replace('{b}', nameB));
                        playSound(160, 'sawtooth', 0.6, 0.5);
                        // T-Rex sempre vence; entre iguais é 50/50
                        let winner, loser;
                        if(a.type === 'T' && b.type !== 'T') { winner = a; loser = b; }
                        else if(b.type === 'T' && a.type !== 'T') { winner = b; loser = a; }
                        else { winner = Math.random() < 0.5 ? a : b; loser = winner === a ? b : a; }
                        const nameW = i18n[lang].names[winner.type]; const nameL = i18n[lang].names[loser.type];
                        addToLog(i18n[lang].fightWin.replace('{winner}', nameW).replace('{loser}', nameL));
                        playSound(60, 'sawtooth', 0.8, 0.4);
                        dinos.splice(dinos.indexOf(loser), 1);
                        // Vencedor volta a comer — cadáver já está sendo consumido
                        winner.eatingTurns = winner.type === 'T' ? 3 : 5;
                    }
                }
            }
        }

        function scan() {
            if(scanAmmo <= 0) {
                const message = msg("auto_scanner_out_of_power_wait");
                addToLog(message); srSay(message); return;
            }
            scanAmmo--;
            playSfx('scan', 0.6, 0.55);
            scanCooldown = 2;
            document.getElementById('scan-ammo').textContent = scanAmmo;
            let found = [];
            addToLog(`${i18n[lang].scanned} ${player.x}, ${player.y}...`);
            for(let y=0; y<GRID_SIZE; y++) {
                for(let x=0; x<GRID_SIZE; x++) {
                    let cell = map[y][x];
                    const dino = dinos.find(d => d.x === x && d.y === y);
                    const corpse = corpses.find(c => c.x === x && c.y === y);
                    if (dino) cell = dino.type; else if (corpse) cell = 'X';
                    if(cell !== '.') {
                        let dx = x - player.x; let dy = y - player.y; let dist = Math.abs(dx) + Math.abs(dy);
                        if(dist >= 0 && dist < 6) {
                            let dirY = dy > 0 ? (msg("auto_s")) : dy < 0 ? (msg("auto_n")) : "";
                            let dirX = dx > 0 ? (msg("auto_e")) : dx < 0 ? (msg("auto_w")) : "";
                            
                            let loc;
                            if (dist === 0) {
                                loc = i18n[lang].here;
                            } else {
                                let parts = [];
                                if (dy !== 0) parts.push(`${Math.abs(dy)}${dirY}`);
                                if (dx !== 0) parts.push(`${Math.abs(dx)}${dirX}`);
                                loc = parts.join(", ");
                            }
                            
                            const names = i18n[lang].names;
                            found.push(`${names[cell] || cell}: ${loc}`);
                        }
                    }
                }
            }
            if (found.length) {
                found.forEach(msg => addToLog(msg));
                srSay(found.join('. '));
            } else {
                addToLog(i18n[lang].nothingNear);
                srSay(i18n[lang].nothingNear);
            }
            playSound(600, 'sine'); draw();
        }

        function updateWeaponButtons() {
            const labels = [i18n[lang].weapon_machete,i18n[lang].weapon_taser,i18n[lang].weapon_grenade,i18n[lang].weapon_laser];
            labels.forEach((name,i)=>{
                const b=document.getElementById(`w-${i+1}`);
                if(!b) return;
                const equipped = player.weaponIdx===i;
                const state = equipped ? (msg("auto_equipped")) : '';
                const ammunition = i===2 ? `: ${player.ammo}` : i===3 ? `: ${laserAmmo}` : '';
                b.textContent = `${i+1}. ${name}${ammunition}${state}`;
                b.classList.toggle('active-weapon', equipped);
                b.setAttribute('aria-pressed', equipped ? 'true' : 'false');
                b.setAttribute('aria-label', `${name}${ammunition}${state}`);
            });
        }

        function setWeapon(idx) {
            if (gameEnded) return;
            turnsPlayed++;
            player.weaponIdx = idx;
            updateWeaponButtons();
            const equipNames = ['equipMachete', 'equipTaser', 'equipGrenade', 'equipLaser'];
            if (!playSfx(equipNames[idx], 0.5)) playSound(400, 'sine', 0.2);
            setTimeout(() => srSay(`${i18n[lang].weapon}: ${i18n[lang].weaponNames[idx]}.`), 120);
            moveDinos();
        }

        function fireDirectional(dx, dy) {
            if (gameEnded) return;
            turnsPlayed++;
            aimMode = false;
            const weapon = weapons[player.weaponIdx];

            // ── Mesma célula (F+F) ───────────────────────────────────────
            if(dx === 0 && dy === 0) {
                if(weapon === 'Machete') {
                    // Cadáver na própria célula → extrai carne (medkit jurássico)
                    const selfCorpseIdx = corpses.findIndex(c => c.x === player.x && c.y === player.y);
                    if(selfCorpseIdx !== -1) {
                        corpses.splice(selfCorpseIdx, 1);
                        if(player.meat < 3) {
                            player.meat++;
                            addToLog(i18n[lang].meatRaw); srSay(i18n[lang].meatRaw);
                        } else {
                            addToLog(i18n[lang].meatMaxed); srSay(i18n[lang].meatMaxed);
                        }
                        addToLog(i18n[lang].meatHarvest);
                        playSwordSlash(); updateStatus(); moveDinos(); draw(); return;
                    }
                    checkHit(player.x, player.y, 10); playSwordSlash();
                } else if(weapon === 'Taser') {
                    checkHit(player.x, player.y, 15);
                    // Queima arbustos adjacentes
                    let burnedBush = false;
                    [{x:0,y:-1},{x:0,y:1},{x:-1,y:0},{x:1,y:0}].forEach(dir=>{
                        const bx=player.x+dir.x, by=player.y+dir.y;
                        if(bx>=0&&bx<GRID_SIZE&&by>=0&&by<GRID_SIZE&&map[by][bx]==='#'){
                            map[by][bx]='.';
                            fires.push({x:bx, y:by, turns:4});
                            playFireCrackle();
                            burnedBush = true;
                        }
                    });
                    if(burnedBush){ addToLog(i18n[lang].taserBush); srSay(i18n[lang].taserBush); }
                    playTaserZap();
                } else if(weapon === 'Granada') {
                    // Granada F+F: exige direção
                    addToLog(msg("auto_grenade_aim_with_f_arrow"));
                    srSay(msg("auto_grenade_needs_a_direction"));
                    return;
                } else if(weapon === 'Laser') {
                    if(laserAmmo<=0){addToLog(i18n[lang].laserNoAmmo);srSay(i18n[lang].laserNoAmmo);return;}
                    laserAmmo--; laserCooldown=2; updateWeaponButtons();
                    const hit=checkHit(player.x,player.y,50);
                    if(hit){addToLog(i18n[lang].laserFire+' '+i18n[lang].laserHit+'!');srSay(i18n[lang].laserFire+' '+i18n[lang].laserHit+'!');playLaserShot();setTimeout(playLaserImpact,180);}
                    else{addToLog(i18n[lang].laserMiss);srSay(i18n[lang].laserMiss);playLaserShot();}
                }
                moveDinos(); draw(); return;
            }

            // ── Com direção (F + seta) ───────────────────────────────────
            if(weapon === 'Machete') {
                // Machete: 1 casa na direção
                const nx=player.x+dx, ny=player.y+dy;
                if(nx>=0&&nx<GRID_SIZE&&ny>=0&&ny<GRID_SIZE){
                    const cell=map[ny][nx];
                    const corpseIdx=corpses.findIndex(c=>c.x===nx&&c.y===ny);
                    if(corpseIdx!==-1){
                        corpses.splice(corpseIdx,1);
                        if(player.meat < 3) {
                            player.meat++;
                            addToLog(i18n[lang].meatRaw); srSay(i18n[lang].meatRaw);
                        } else {
                            addToLog(i18n[lang].meatMaxed); srSay(i18n[lang].meatMaxed);
                        }
                        addToLog(i18n[lang].meatHarvest);
                        playSound(150,'square',0.4,0.4); unlockCard('disturber');
                    }
                    if(cell==='#'){map[ny][nx]='.';addToLog(msg("auto_bush_cleared"));srSay(msg("auto_bush_cleared"));playSfx('bush', 0.85); playSwordSlash();unlockCard('lumberjack');}
                    checkHit(nx,ny,10);
                }
                playSwordSlash();
            } else if(weapon === 'Taser') {
                // Taser com direção: só queima arbusto adjacente naquela direção
                const tnx=player.x+dx, tny=player.y+dy;
                if(tnx>=0&&tnx<GRID_SIZE&&tny>=0&&tny<GRID_SIZE&&map[tny][tnx]==='#') {
                    map[tny][tnx]='.';
                    fires.push({x:tnx, y:tny, turns:4});
                    addToLog(i18n[lang].taserBush); srSay(i18n[lang].taserBush);
                    playFireCrackle(); playTaserZap(); moveDinos(); draw(); return;
                }
                // Sem arbusto na direção: apenas corpo a corpo
                addToLog(msg("auto_taser_melee_only_f_f"));
                srSay(msg("auto_taser_melee_only"));
                return;
            } else if(weapon === 'Granada') {
                // Granada: arremessa até 2 casas na direção, área 2x2 no ponto de impacto
                if(player.ammo<=0){addToLog(i18n[lang].noAmmo);srSay(i18n[lang].noAmmo);return;}
                player.ammo--;
                const gx=player.x+dx*2, gy=player.y+dy*2;
                let hits=0;
                for(let oy=0;oy<=1;oy++) for(let ox=0;ox<=1;ox++){
                    const tx=gx+ox, ty=gy+oy;
                    if(tx>=0&&tx<GRID_SIZE&&ty>=0&&ty<GRID_SIZE) if(checkHit(tx,ty,25)) hits++;
                }
                const dirName=dx===0?(dy<0?(msg("auto_north")):(msg("auto_south"))):(dx<0?(msg("auto_west")):(msg("auto_east")));
                const hitMsg = hits>0?(msg("hit_s", hits)):'';
                addToLog((msg("auto_grenade", dirName))+hitMsg);
                srSay((msg("auto_grenade_thrown", dirName))+(hits>0?(msg("hit", hits)):''));
                if (!playSfx('grenade', 0.75)) playSound(150,'sawtooth',0.8,0.6);
            } else if(weapon === 'Laser') {
                // Laser: linha reta até 8 casas, para no 1° dino atingido
                if(laserAmmo<=0){addToLog(i18n[lang].laserNoAmmo);srSay(i18n[lang].laserNoAmmo);return;}
                laserAmmo--; laserCooldown=2; updateWeaponButtons();
                let hit=false;
                for(let step=1;step<=8;step++){
                    const lx=player.x+dx*step, ly=player.y+dy*step;
                    if(lx<0||lx>=GRID_SIZE||ly<0||ly>=GRID_SIZE) break;
                    if(map[ly][lx]==='#') break; // arbusto bloqueia
                    if(checkHit(lx,ly,50)){hit=true;break;}
                }
                const dirName=dx===0?(dy<0?(msg("auto_north")):(msg("auto_south"))):(dx<0?(msg("auto_west")):(msg("auto_east")));
                if(hit){addToLog(i18n[lang].laserFire+' '+dirName+'. '+i18n[lang].laserHit+'!');srSay(i18n[lang].laserFire+' '+dirName+'. '+i18n[lang].laserHit+'!');playLaserShot();setTimeout(playLaserImpact,180);}
                else{addToLog(i18n[lang].laserMiss+' ('+dirName+')');srSay(i18n[lang].laserMiss);playLaserShot();}
            }
            moveDinos(); draw();
        }

        function checkHit(x, y, dmg) {
            let hit = false;
            for(let i = dinos.length - 1; i >= 0; i--) {
                const d = dinos[i];
                if(d.x === x && d.y === y) {
                    d.hp -= dmg;
                    const dName = i18n[lang].names[d.type];
                    // Triceratops fica provoked ao levar hit
                    if(d.type === '3' && d.hp > 0) d.provoked = true;
                    if(weapons[player.weaponIdx] === 'Taser') {
                        if(d.type === 'T') unlockCard('gambler');
                        if(d.type === 'A') {
                            // Anquilossauro é imune ao Taser
                            playSound(200, 'square', 0.3, 0.3);
                            addToLog(i18n[lang].ankyloImune);
                            srSay(i18n[lang].ankyloImune);
                        } else {
                            const stunChance = d.type === 'T' ? 0.35 : d.type === '3' ? 0.65 : 0.65;
                            if(Math.random() < stunChance) {
                                d.stunned = 3;
                                playSound(1200, 'sine', 0.2, 0.5);
                                addToLog(msg("auto_stun_paralyzed", dName));
                                srSay(msg("auto_stun_paralyzed", dName));
                                if(!stunDone) { stunDone = true; unlockCard('stun'); addToLog('★ ' + (msg("auto_card_unlocked_precise_shock"))); }
                            } else {
                                playSound(400, 'sine', 0.15, 0.3);
                                addToLog(msg("auto_taser_resisted_the_shock", dName));
                                srSay(msg("auto_taser_resisted_the_shock", dName));
                            }
                        }
                    }
                    if(d.hp <= 0) {
                        addToLog(`${i18n[lang].kill}: ${dName}!`); srSay(`${i18n[lang].kill}: ${dName}!`); corpses.push({x: d.x, y: d.y});
                        // Contagem de kills para galeria
                        const dtype = d.type;
                        killCount[dtype] = (killCount[dtype] || 0) + 1;
                        killCount.total++;
                        if(dtype === 'V' && killCount.V === 1) { unlockCard('velociraptor'); addToLog('★ ' + (msg("auto_card_unlocked_velociraptor"))); }
                        if(dtype === 'T') { unlockCard('trex'); addToLog('★ ' + (msg("auto_card_unlocked_tyrannosaurus_rex"))); }
                        if((dtype === 'F' || dtype === 'A' || dtype === '3' || dtype === 'W') && killCount[dtype] === 1) {
                            if(dtype === 'F') { unlockCard('herd'); addToLog('★ ' + (msg("auto_card_unlocked_herd_dinosaur"))); }
                            if(dtype === 'A') { unlockCard('ankylosaur'); addToLog('★ ' + (msg("auto_card_unlocked_ankylosaurus"))); }
                            if(dtype === '3') { unlockCard('triceratops'); addToLog('★ ' + (msg("auto_card_unlocked_triceratops"))); }
                            if(dtype === 'W') { unlockCard('parasaur'); addToLog('★ ' + (msg("auto_card_unlocked_parasaurolophus"))); }
                        }
                        if(killCount.V >= 5) { unlockCard('exterminator'); }
                        if(killCount.total >= 10) { unlockCard('apex'); }
                        dinos.splice(i, 1);
                    } else {
                        addToLog(`${i18n[lang].hit}: ${dName}! (HP: ${d.hp})`);
                        srSay(`${i18n[lang].hit}: ${dName}! ${i18n[lang].remainingHp}: ${d.hp}.`);
                        if(!(weapons[player.weaponIdx] === 'Taser')) {
                            let rdx = player.x - d.x; let rdy = player.y - d.y;
                            if(Math.abs(rdx) > Math.abs(rdy)) d.x += rdx > 0 ? 1 : -1; else d.y += rdy > 0 ? 1 : -1;
                        }
                        playSound(120, 'sawtooth', 0.2, 0.3);
                        // Contra-ataque imediato se não estiver stunned e não for Taser
                        if(weapons[player.weaponIdx] !== 'Taser' && d.stunned <= 0) {
                            const counterDmg = d.type === 'T' ? 25 : 5;
                            player.hp -= counterDmg;
                            addToLog(msg("auto_counter_attacks_hp", dName, counterDmg)); srSay(msg("auto_counter_attacks_hp_afd822", dName, player.hp));
                            playSound(220, 'sawtooth', 0.4, 0.2);
                            if(player.hp <= 0) { player.hp = 0; addToLog(i18n[lang].gameOver); srSay(i18n[lang].gameOver); finishGame(false); }
                        }
                    }
                    hit = true;
                }
            }
            return hit;
        }

        function playSwordSlash() {
            if (playSfx('machete', 0.7)) return;
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            // Impacto seco: ruído branco filtrado com envelope agressivo
            const bufSize = audioCtx.sampleRate * 0.18;
            const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
            const data = buf.getChannelData(0);
            for(let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

            const src = audioCtx.createBufferSource();
            src.buffer = buf;

            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1800;
            filter.Q.value = 1.5;

            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.7, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            src.start();
            src.stop(audioCtx.currentTime + 0.18);
        }

        function playTaserZap() {
            if (playSfx('taser', 0.7)) return;
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            // Sweep elétrico: frequência desce rapidamente com harmônico
            const t = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            osc.type = 'square';
            osc.frequency.setValueAtTime(2400, t);
            osc.frequency.exponentialRampToValueAtTime(180, t + 0.18);

            const osc2 = audioCtx.createOscillator();
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(3600, t);
            osc2.frequency.exponentialRampToValueAtTime(260, t + 0.15);

            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);

            const gain2 = audioCtx.createGain();
            gain2.gain.setValueAtTime(0.15, t);
            gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.18);

            osc.connect(gain);   gain.connect(audioCtx.destination);
            osc2.connect(gain2); gain2.connect(audioCtx.destination);

            osc.start(t);  osc.stop(t + 0.22);
            osc2.start(t); osc2.stop(t + 0.22);
        }

        function playEnvironmentSonar() {
            // Som de passo
            playSound(80, 'sine', 0.12, 0.08);

            const sonarItems = [];

            // Varre raio 3 ao redor do jogador
            for (let dy = -3; dy <= 3; dy++) {
                for (let dx = -3; dx <= 3; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    const nx = player.x + dx; const ny = player.y + dy;
                    if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
                    const dist = Math.abs(dx) + Math.abs(dy);
                    let cell = map[ny][nx];
                    const dino = dinos.find(d => d.x === nx && d.y === ny);
                    const corpse = corpses.find(c => c.x === nx && c.y === ny);
                    if (dino) cell = dino.type; else if (corpse) cell = 'X';

                    let freq = 0; let type = 'sine'; let maxDist = 1;
                    if (cell === 'P')         { freq = 880;    type = 'triangle'; maxDist = 1; }
                    else if (cell === '*')    { freq = 600;    type = 'triangle'; maxDist = 1; }
                    else if (cell === '#')    { freq = 150;    type = 'square';   maxDist = 1; }
                    else if (cell === 'M')    { freq = 523.25; type = 'sine';     maxDist = 2; }
                    else if (cell === 'X')    { freq = 200;    type = 'square';   maxDist = 2; }
                    else if (cell === 'V')    { freq = 180;    type = 'sawtooth'; maxDist = 3; }
                    else if (cell === 'T')    { freq = 80;     type = 'sawtooth'; maxDist = 3; }

                    if (freq > 0 && dist <= maxDist) {
                        const vol = 0.25 - (dist - 1) * 0.07;
                        const pan = dx / 3;
                        sonarItems.push({ freq, type, vol: Math.max(vol, 0.04), pan });
                    }
                }
            }

            // Toca cada item com delay para não sobrepor tudo
            sonarItems.forEach((item, i) => {
                setTimeout(() => playSound(item.freq, item.type, item.vol, 0.15, item.pan), i * 120);
            });
        }

        function enterAimMode() {
            aimMode = true;
            srSay(i18n[lang].aimMode);
            addToLog(i18n[lang].aimMode);
        }

        function playLaserShot() {
            if (playSfx('laser', 0.75)) return;
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const t = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1800, t);
            osc.frequency.exponentialRampToValueAtTime(400, t + 0.25);
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.4, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.3);
        }

        function playLaserImpact() {
            // Impacto do laser: "thud" elétrico — freq alta que cai, com burst de ruído
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const t = audioCtx.currentTime;
            // Onda elétrica de impacto
            const osc = audioCtx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(900, t);
            osc.frequency.exponentialRampToValueAtTime(80, t + 0.18);
            const oscGain = audioCtx.createGain();
            oscGain.gain.setValueAtTime(0.5, t);
            oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
            osc.connect(oscGain); oscGain.connect(audioCtx.destination);
            osc.start(t); osc.stop(t + 0.2);
            // Burst de ruído junto
            const bufSize = Math.floor(audioCtx.sampleRate * 0.1);
            const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
            const data = buf.getChannelData(0);
            for(let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i/bufSize);
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            const noiseGain = audioCtx.createGain();
            noiseGain.gain.setValueAtTime(0.35, t + 0.02);
            noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
            src.connect(noiseGain); noiseGain.connect(audioCtx.destination);
            src.start(t + 0.02); src.stop(t + 0.12);
        }

        function playFireCrackle(loud = true) {
            // Candidato 51 (CC0): usar o efeito real e manter o Web Audio como fallback.
            if (playSfx('fire', loud ? 1.0 : 0.45, loud ? 0.8 : 0.35)) return;
            // Fallback: crepitar sintetizado de fogueira.
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const t = audioCtx.currentTime;
            const vol = loud ? 0.45 : 0.18;
            const dur = loud ? 0.55 : 0.25;
            // Ruído filtrado (frequência baixa = "calor")
            const bufSize = Math.floor(audioCtx.sampleRate * dur);
            const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
            const data = buf.getChannelData(0);
            for(let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            filter.Q.value = 0.7;
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(vol, t);
            gain.gain.linearRampToValueAtTime(vol * 0.7, t + dur * 0.4);
            gain.gain.exponentialRampToValueAtTime(0.01, t + dur);
            // Segundo "estalo" seco
            const buf2 = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.06), audioCtx.sampleRate);
            const d2 = buf2.getChannelData(0);
            for(let i = 0; i < d2.length; i++) d2[i] = (Math.random() * 2 - 1) * (1 - i/d2.length);
            const src2 = audioCtx.createBufferSource();
            src2.buffer = buf2;
            const g2 = audioCtx.createGain();
            g2.gain.setValueAtTime(vol * 0.6, t + 0.12);
            g2.gain.exponentialRampToValueAtTime(0.01, t + 0.18);
            src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
            src2.connect(g2); g2.connect(audioCtx.destination);
            src.start(t); src.stop(t + dur);
            src2.start(t + 0.12); src2.stop(t + 0.18);
        }

        function playFireOut() {
            // Brasa se apagando: ruído curto que cai de frequência, tipo "tssssh"
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const t = audioCtx.currentTime;
            const bufSize = Math.floor(audioCtx.sampleRate * 0.3);
            const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
            const data = buf.getChannelData(0);
            for(let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2400, t);
            filter.frequency.exponentialRampToValueAtTime(200, t + 0.3);
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
            src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
            src.start(t); src.stop(t + 0.3);
        }
