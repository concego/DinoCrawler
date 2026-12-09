        const container = document.getElementById('game-container');
        const menuMusic = document.getElementById('menu-music');
        const valleyAmbience = document.getElementById('valley-ambience');
        const valleyMusic = document.getElementById('valley-music');
        const sfx = {
            cursor: new Audio('audio/02-ui-click-002.ogg'),
            confirm: new Audio('audio/05-ui-confirmation-001.ogg'),
            open: new Audio('audio/06-ui-open-001.ogg'),
            scan: new Audio('audio/09-scan-computer-001.ogg'),
            scanEquip: new Audio('audio/11-scan-switch-001.ogg'),
            equipTaser: new Audio('audio/01-ui-click-001.ogg'),
            taser: new Audio('audio/20-taser-forcefield-001.ogg'),
            equipMachete: new Audio('audio/23-machete-metal-000.ogg'),
            machete: new Audio('audio/24-machete-mining-000.ogg'),
            equipGrenade: new Audio('audio/35-equip-switch-002.ogg'),
            grenade: new Audio('audio/16-grenade-crunch-000.ogg'),
            equipLaser: new Audio('audio/14-laser-small-000.ogg'),
            laser: new Audio('audio/15-laser-large-000.ogg'),
            machineMissing: new Audio('audio/10-scan-glitch-001.ogg'),
            machineOn: new Audio('audio/30-machine-space-low-000.ogg'),
            fire: new Audio('audio/fire-crackle.ogg'),
            bush: new Audio('audio/bush-rustle-02.flac'),
            back: new Audio('audio/menu-back-slide-electronic-00.mp3')
        };
        Object.values(sfx).forEach(audio => { audio.preload = 'auto'; });

        function playSfx(name, volume = 0.6, maxDuration = null) {
            const audio = sfx[name];
            if (!audio) return false;
            try {
                audio.pause();
                audio.currentTime = 0;
                audio.volume = volume;
                const promise = audio.play();
                if (promise && promise.catch) promise.catch(() => {});
                if (maxDuration) setTimeout(() => { try { audio.pause(); audio.currentTime = 0; } catch(e) {} }, maxDuration * 1000);
                return true;
            } catch(e) { return false; }
        }
        const rexTension = document.getElementById('rex-tension');
        const log = document.getElementById('log');
        const srSlots = [document.getElementById('sr-a'), document.getElementById('sr-b')];
        let srIdx = 0;
        const GRID_SIZE = 20;
        


        let player = { x: 1, y: 1, hp: 120, o2: 100, parts: 0, weaponIdx: 0, ammo: 8, meat: 0 };
        let turnsPlayed = 0;
        let gameEnded = false;
        const weapons = ['Machete', 'Taser', 'Granada', 'Laser'];
        let laserAmmo = 5;      // tiros disponíveis
        let laserCooldown = 0;  // turnos até ganhar +1 tiro
        let scanAmmo = 3;       // usos de scan disponíveis
        let scanCooldown = 0;   // turnos até ganhar +1 uso
        let aimMode = false;    // aguardando seta após F
        let map = [];
        let dinos = [];
        let corpses = [];
        let fires = [];  // {x, y, turns} — fogueiras ativas
        let rexRoarTimer = 0; // turnos até o próximo rugido do T-Rex
        let audioCtx = null;
        let ambientNodes = null; // nós do som ambiente
        let rexAwake = false;
        let breathingTimeout = null; // handle do loop de respiração ofegante
        let helpReturnScreen = 'screen-menu';
        let howToReturnScreen = 'screen-menu';
        let legendReturnScreen = 'screen-help';

        // --- Galeria / Colecionáveis ---
        let unlockedCards = new Set();
        try {
            const saved = localStorage.getItem('dinoCrawlerCards');
            if(saved) JSON.parse(saved).forEach(id => unlockedCards.add(id));
        } catch(e) {}
        let killCount = { V: 0, T: 0, F: 0, A: 0, '3': 0, W: 0, total: 0 };
        let stunDone = false;
