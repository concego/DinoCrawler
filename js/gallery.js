function unlockCard(id) {
            unlockedCards.add(id);
            try { localStorage.setItem('dinoCrawlerCards', JSON.stringify([...unlockedCards])); } catch(e) {}
            updateGalleryAvailability();
        }

        function renderCard(card, unlocked) {
            const l = lang || 'pt';
            const div = document.createElement('div');
            div.className = 'gallery-card' + (unlocked ? '' : ' locked');
            const artLines = card.art.replace(/\\n/g, '\n');
            if(unlocked) {
                div.setAttribute('aria-label', (card.name[l] || card.name.en) + '. ' + (card.altText[l] || card.altText.en) + '. ' + (card.fact[l] || card.fact.en));
                div.innerHTML =
                    '<div class="card-name">' + (card.name[l] || card.name.en) + '</div>' +
                    '<pre class="card-art" aria-hidden="true">' + artLines + '</pre>' +
                    '<div class="card-fact">' + (card.fact[l] || card.fact.en) + '</div>' +
                    '<div class="card-badge">' + (card.badge[l] || card.badge.en) + '</div>';
            } else {
                div.setAttribute('aria-label', i18n[lang].lockedCard);
                div.innerHTML =
                    '<div class="card-name">???</div>' +
                    '<pre class="card-art" aria-hidden="true">  ???\n\n  ???\n\n  ???</pre>' +
                    '<div class="card-fact">???</div>';
            }
            return div;
        }

        function openGallery() {
            if (unlockedCards.size === 0) return;
            renderGalleryTab('bestiary');
            switchTab('bestiary');
            showScreen('screen-gallery');
        }

        function switchTab(tab) {
            document.getElementById('gallery-bestiary').style.display = tab === 'bestiary' ? 'flex' : 'none';
            document.getElementById('gallery-achievements').style.display = tab === 'achievements' ? 'flex' : 'none';
            document.getElementById('tab-bestiary').classList.toggle('active-tab', tab === 'bestiary');
            document.getElementById('tab-achievements').classList.toggle('active-tab', tab === 'achievements');
            renderGalleryTab(tab);
        }

        function renderGalleryTab(tab) {
            const container = document.getElementById('gallery-' + tab);
            container.innerHTML = '';
            CARDS[tab].forEach(card => container.appendChild(renderCard(card, unlockedCards.has(card.id))));
        }

        function updateGalleryLang() {
            const l = lang || 'pt';
            const t = i18n[lang];
            document.getElementById('btn-gallery').textContent = t.gallery;
            document.getElementById('btn-gallery-back').textContent = t.galleryBack;
            document.getElementById('gallery-title').textContent = t.galleryTitle;
            document.getElementById('tab-bestiary').textContent = t.galleryBestiary;
            document.getElementById('tab-achievements').textContent = t.galleryAchievements;
        }
