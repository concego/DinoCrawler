const CARDS = {
            bestiary: [
                {
                    id: 'velociraptor',
                    name: { pt: 'Velociraptor', en: 'Velociraptor' , fr: "Vélociraptor" },
                    art: `  __\n /  \\>\n( o  )\n \\__/|\n  | |\\\n  | | \\`,
                    altText: { pt: 'Velociraptor em postura de ataque, com garra traseira erguida e boca aberta', en: 'Velociraptor in attack posture, rear claw raised and mouth open' , fr: "Vélociraptor en posture d’attaque, griffe arrière levée et gueule ouverte" },
                    fact: { pt: 'O Velociraptor real tinha o tamanho de um peru — e era coberto de penas. O que Hollywood mostrou era, na verdade, um Deinonychus.', en: 'The real Velociraptor was turkey-sized — and feathered. What Hollywood showed was actually a Deinonychus.' , fr: "Le véritable vélociraptor avait la taille d’une dinde et était couvert de plumes. Ce qu’Hollywood a montré était en réalité un Deinonychus." },
                    badge: { pt: '✦ Desbloqueado: 1° Kill', en: '✦ Unlocked: 1st Kill' , fr: "✦ Débloqué : première élimination" }
                },
                {
                    id: 'trex',
                    name: { pt: 'Tiranossauro Rex', en: 'Tyrannosaurus Rex' , fr: "Tyrannosaure Rex" },
                    art: `  ___\n /O O\\\n|  ^  |\n \\___/\n  | |\n _| |_`,
                    altText: { pt: 'T-Rex visto de frente, cabeça enorme e braços atrofiados', en: 'T-Rex seen from the front, huge head and tiny arms' , fr: "T-Rex vu de face, tête énorme et bras minuscules"},
                    fact: { pt: 'A visão do T-Rex era mais aguçada do que a de uma águia. Ele não caçava pelo movimento — ele te viu antes de você perceber que ele existia.', en: "T-Rex vision was sharper than an eagle's. It didn't hunt by movement — it saw you before you knew it existed." , fr: "La vue du T-Rex était plus perçante que celle d’un aigle. Il vous avait repéré avant même que vous sachiez qu’il était là." },
                    badge: { pt: '✦ Desbloqueado: Rex Abatido', en: '✦ Unlocked: Rex Slain' , fr: "✦ Débloqué : T-Rex éliminé" }
                },
                {
                    id: 'herd',
                    name: { pt: 'Dino de Manada', en: 'Herd Dinosaur' , fr: "Dinosaure grégaire" },
                    art: `->-\\\n   /O\\\n  ( - )\n ->/ \\->\n  |   |`,
                    altText: { pt: 'Dinossauro de manada em corrida, corpo inclinado para frente em alta velocidade', en: 'Herd dinosaur running, body leaning forward at full speed' , fr: "Dinosaure grégaire courant, le corps incliné vers l’avant à grande vitesse"},
                    fact: { pt: 'Fósseis de Tenontosaurus cercado por vários Deinonychus sugerem que caça coordenada em grupo era real — e letal.', en: 'Fossils of Tenontosaurus surrounded by multiple Deinonychus suggest coordinated group hunting was real — and lethal.' , fr: "Des fossiles de Tenontosaurus entouré de plusieurs Deinonychus suggèrent que la chasse en groupe était réelle — et mortelle." },
                    badge: { pt: '✦ Desbloqueado: 1° Kill de Manada', en: '✦ Unlocked: 1st Herd Kill' , fr: "✦ Débloqué : première élimination en meute" }
                }
            ],
            achievements: [
                {
                    id: 'stun',
                    name: { pt: 'Choque Certeiro', en: 'Precise Shock' , fr: "Décharge précise" },
                    art: `  /|\\\n / | \\\n/~~*~~\\\n   |\n  /|\\`,
                    altText: { pt: 'Taser faiscando com arco elétrico ao centro', en: 'Taser sparking with electric arc at center' , fr: "Taser parcouru d’un arc électrique" },
                    fact: { pt: 'O Taser cria um campo elétrico que interrompe os sinais nervosos musculares. Num dino de 500kg, isso exige coragem — ou loucura.', en: 'A Taser creates an electric field disrupting muscle nerve signals. On a 500kg dino, that takes courage — or madness.' , fr: "Le taser crée un champ électrique qui interrompt les signaux nerveux des muscles. Sur un dinosaure de 500 kg, il faut du courage — ou de la folie." },
                    badge: { pt: '✦ Desbloqueado: 1° Stun com Taser', en: '✦ Unlocked: 1st Taser Stun' , fr: "✦ Débloqué : première paralysie au taser" }
                },
                {
                    id: 'ankylosaur',
                    name: { pt: 'Anquilossauro', en: 'Ankylosaurus' , fr: "Ankylosaure" },
                    art: `  _____\n /o   o\\\n|  ---  |\n|_______| \n  | | |\n  o   o`,
                    altText: { pt: 'Anquilossauro visto de cima, corpo blindado com placas ósseas e cauda em forma de clava', en: 'Ankylosaurus seen from above, armored body with bone plates and club-shaped tail' , fr: "Ankylosaure vu de dessus, corps cuirassé de plaques osseuses et queue en massue"},
                    fact: { pt: 'A cauda-clava do Anquilossauro podia quebrar ossos do T-Rex. A couraça era tão densa que até raios X têm dificuldade de penetrar fósseis inteiros.', en: "Ankylosaurus's club tail could break T-Rex bones. The armor was so dense that X-rays struggle to penetrate intact fossils." , fr: "La queue en massue de l’ankylosaure pouvait briser les os du T-Rex. Son armure était si dense que les rayons X peinent à traverser des fossiles entiers." },
                    badge: { pt: '✦ Desbloqueado: Anquilossauro Abatido', en: '✦ Unlocked: Ankylosaurus Slain' , fr: "✦ Débloqué : ankylosaure éliminé" }
                },
                {
                    id: 'triceratops',
                    name: { pt: 'Triceratops', en: 'Triceratops' , fr: "Tricératops" },
                    art: `   ///\n  /O O\\\n |  ---\n  \\___/\n   | |`,
                    altText: { pt: 'Triceratops em postura de carga, chifres apontados para frente e patas traseiras impulsionadas', en: 'Triceratops in charging posture, horns pointed forward and hind legs driving' , fr: "Tricératops en position de charge, cornes pointées vers l’avant et pattes arrière propulsées"},
                    fact: { pt: 'O Triceratops era neutro — até você mexer com ele. Pesquisas recentes indicam que suas costas tinham uma franja de espinhos curtos, como um moicano ósseo.', en: 'Triceratops was neutral — until you provoked it. Recent research suggests its back had a fringe of short spines, like a bony mohawk.', fr: 'Le tricératops restait neutre — jusqu’à ce qu’on le provoque. Des recherches récentes suggèrent que son dos portait une rangée de petites épines, comme une crête osseuse.' },
                    badge: { pt: '✦ Desbloqueado: Triceratops Abatido', en: '✦ Unlocked: Triceratops Slain' , fr: "✦ Débloqué : tricératops éliminé" }
                },
                {
                    id: 'parasaur',
                    name: { pt: 'Parasaurolofo', en: 'Parasaurolophus' , fr: "Parasaurolophus" },
                    art: `  (~~~)\n  /O  \\\n | === |\n  \\___/\n   | |`,
                    altText: { pt: 'Parasaurolofo com crista tubular erguida, boca aberta em vocalização de alerta', en: 'Parasaurolophus with raised tubular crest, mouth open in alert call' , fr: "Parasaurolophus à la crête tubulaire dressée, gueule ouverte en cri d’alerte" },
                    fact: { pt: 'A crista do Parasaurolofo era um tubo ósseo oco — funcionava como um instrumento de sopro, produzindo chamados graves que ecoavam por quilômetros.', en: "Parasaurolophus's crest was a hollow bone tube — it worked like a wind instrument, producing deep calls that echoed for kilometers." , fr: "La crête du Parasaurolophus était un tube osseux creux, comme un instrument à vent produisant des appels graves qui résonnaient à des kilomètres." },
                    badge: { pt: '✦ Desbloqueado: Parasaurolofo Abatido', en: '✦ Unlocked: Parasaurolophus Slain' , fr: "✦ Débloqué : Parasaurolophus éliminé" }
                },
                {
                    id: 'exterminator',
                    name: { pt: 'Exterminador', en: 'Exterminator' , fr: "Exterminateur" },
                    art: `X   X\n X X\n  X\n X X\nX   X`,
                    altText: { pt: 'Pilha de ossos cruzados representando múltiplos abates', en: 'Crossed bones pile representing multiple kills' , fr: "Tas d’ossements croisés symbolisant plusieurs éliminations" },
                    fact: { pt: 'Velociraptor caçava em grupo. Matar 5 numa mesma expedição significa que você quebrou a hierarquia da matilha. O restante vai lembrar.', en: 'Velociraptor hunted in packs. Killing 5 in one run means you broke the pack hierarchy. The rest will remember.' , fr: "Le vélociraptor chassait en meute. En éliminer 5 au cours d’une expédition signifie que vous avez brisé sa hiérarchie. Les survivants s’en souviendront." },
                    badge: { pt: '✦ Desbloqueado: 5 Velos Abatidos', en: '✦ Unlocked: 5 Velos Killed' , fr: "✦ Débloqué : 5 vélociraptors éliminés" }
                },
                {
                    id: 'apex',
                    name: { pt: 'Apex Hunter', en: 'Apex Hunter' , fr: "Chasseur suprême" },
                    art: `  /\\\n /XX\\\n/ __ \\\n|    |\n \\  /`,
                    altText: { pt: 'Caveira de dinossauro sobre fundo escuro, símbolo de predador máximo', en: 'Dinosaur skull on dark background, symbol of apex predator' , fr: "Crâne de dinosaure sur fond sombre, symbole du prédateur suprême" },
                    fact: { pt: 'No Cretáceo, nenhum humano deveria estar no topo da cadeia alimentar. Você mudou isso.', en: 'In the Cretaceous, no human should be at the top of the food chain. You changed that.' , fr: "Au Crétacé, aucun humain n’aurait dû être au sommet de la chaîne alimentaire. Vous avez changé la donne." },
                    badge: { pt: '✦ Desbloqueado: 10 Kills na Run', en: '✦ Unlocked: 10 Kills in Run' , fr: "✦ Débloqué : 10 éliminations en une partie" }
                },
                {
                    id: 'escape',
                    name: { pt: 'Dr. Aris: A Fuga', en: 'Dr. Aris: The Escape' , fr: "Dr Aris : L’évasion" },
                    art: `[Dr.Aris]\n  (o_o)\n  /|\\\n  / \\\n~MAQUINA~`,
                    altText: { pt: 'Dr. Aris de frente para a Máquina do Tempo, prestes a escapar do Cretáceo', en: 'Dr. Aris facing the Time Machine, about to escape the Cretaceous' , fr: "Dr Aris face à la machine à voyager dans le temps, prêt à fuir le Crétacé", fr: "Dr Aris face à la machine à voyager dans le temps, prêt à fuir le Crétacé"},
                    fact: { pt: '"Eu sobrevivi ao Cretáceo com uma mochila, um machete e muito oxigênio. E prometo que nunca mais vou reclamar do trânsito." — Dr. Aris', en: '"I survived the Cretaceous with a backpack, a machete, and a lot of oxygen. I promise I\'ll never complain about traffic again." — Dr. Aris' , fr: "« J’ai survécu au Crétacé avec un sac à dos, une machette et beaucoup d’oxygène. Et je promets de ne plus me plaindre des embouteillages. » — Dr Aris" },
                    badge: { pt: '✦ Desbloqueado: Escapou!', en: '✦ Unlocked: Escaped!' , fr: "✦ Débloqué : évasion réussie !" }
                },
                {
                    id: 'gambler',
                    name: { pt: 'O Apostador', en: 'The Gambler' , fr: "Le parieur" },
                    art: `  ???\n /T-R\\\n| REX |\n \\---/\n  ZAP`,
                    altText: { pt: 'Silhueta do T-Rex com raio de taser apontado para ele, simbolizando uma aposta arriscada', en: 'T-Rex silhouette with taser bolt aimed at it, symbolizing a risky bet' , fr: "Silhouette de T-Rex visée par une décharge de taser, symbole d’un pari risqué" },
                    fact: { pt: 'A probabilidade de paralisar um T-Rex com um Taser é de 35%. Você sabia disso e atirou mesmo assim. Isso tem um nome — e não é coragem.', en: 'The odds of stunning a T-Rex with a Taser are 35%. You knew that and fired anyway. That has a name — and it\'s not courage.' , fr: "La probabilité de paralyser un T-Rex avec un taser est de 35 %. Vous le saviez et vous avez tiré quand même. Ça porte un nom — et ce n’est pas le courage." },
                    badge: { pt: '✦ Desbloqueado: Taser no T-Rex', en: '✦ Unlocked: Taser on T-Rex' , fr: "✦ Débloqué : taser sur le T-Rex" }
                },
                {
                    id: 'stubborn',
                    name: { pt: 'Teimoso', en: 'Stubborn' , fr: "Têtu" },
                    art: `  (o_o)\n  /|\\\n  / \\\n  [M]\n  ???`,
                    altText: { pt: 'Dr. Aris parado em frente à máquina do tempo sem as peças, olhar confuso', en: 'Dr. Aris standing in front of the time machine without parts, confused look' , fr: "Dr Aris devant la machine sans ses pièces, l’air perplexe", fr: "Dr Aris devant la machine à voyager dans le temps, sans les pièces, l’air perplexe"},
                    fact: { pt: 'A Máquina precisa de 5 peças para funcionar. Você chegou sem elas. Tecnicamente isso é uma visita. Tecnicamente.', en: 'The Machine needs 5 parts to work. You arrived without them. Technically that\'s a visit. Technically.' , fr: "La machine a besoin de 5 pièces pour fonctionner. Vous êtes arrivé sans elles. Techniquement, c’est une visite. Techniquement." },
                    badge: { pt: '✦ Desbloqueado: Máquina sem peças', en: '✦ Unlocked: Machine without parts' , fr: "✦ Débloqué : machine sans pièces" }
                },
                {
                    id: 'countdown',
                    name: { pt: 'Countdown', en: 'Countdown' , fr: "Compte à rebours" },
                    art: `  10...\n  5...\n  3...\n  1...\n  [GO]`,
                    altText: { pt: 'Contagem regressiva em texto, chegando a zero — referência ao tema da Game Jam', en: 'Countdown text reaching zero — reference to the Game Jam theme' , fr: "Compte à rebours affiché jusqu’à zéro, référence au thème de la Game Jam" },
                    fact: { pt: 'O tema da GMTK 2026 era Built to Scale. Você saiu com o O2 no limite — cada segundo contado. A Máquina ligou no último suspiro.', en: 'GMTK 2026\'s theme was Built to Scale. You escaped with O2 at the limit — every second counted. The Machine fired on the last breath.' , fr: "Le thème de la GMTK 2026 était « Built to Scale ». Vous vous êtes échappé avec un O2 au plus bas : chaque seconde comptait. La machine s’est activée au dernier souffle." },
                    badge: { pt: '✦ Desbloqueado: Fugiu com O2 ≤ 10', en: '✦ Unlocked: Escaped with O2 ≤ 10' , fr: "✦ Débloqué : évasion avec O2 ≤ 10" }
                },
                {
                    id: 'lumberjack',
                    name: { pt: 'Lenhador', en: 'Lumberjack' , fr: "Bûcheron" },
                    art: `  ###\n  #|#\n  #|#\n  |||\n  |||`,
                    altText: { pt: 'Arbusto sendo cortado ao meio por um golpe de machete', en: 'Bush being cut in half by a machete blow' , fr: "Buisson coupé en deux par un coup de machette" },
                    fact: { pt: 'Os arbustos do Cretáceo eram cycas e fetos gigantes — plantas que sobreviveram à extinção dos dinos. Você cortou uma. Parabéns.', en: 'The Cretaceous bushes were cycads and giant ferns — plants that survived the dino extinction. You cut one down. Congrats.' , fr: "Les buissons du Crétacé étaient des cycas et des fougères géantes, des plantes ayant survécu à l’extinction des dinosaures. Vous en avez coupé une. Bravo." },
                    badge: { pt: '✦ Desbloqueado: Arbusto Cortado', en: '✦ Unlocked: Bush Cut' , fr: "✦ Débloqué : buisson coupé" }
                },
                {
                    id: 'disturber',
                    name: { pt: 'Perturbador', en: 'Disturber' , fr: "Perturbateur" },
                    art: `  XXX\n X   X\n  ---\n  ???\n  ...`,
                    altText: { pt: 'Cadáver de dinossauro sendo destruído, representado por X e traços', en: 'Dinosaur corpse being destroyed, represented by X marks and dashes' , fr: "Cadavre de dinosaure détruit, représenté par des X et des traits" },
                    fact: { pt: 'Os dinos são atraídos por cadáveres. Destruir um remove a isca — mas também apaga evidências. O que você está escondendo, Dr. Aris?', en: 'Dinos are attracted to corpses. Destroying one removes the bait — but also erases evidence. What are you hiding, Dr. Aris?' , fr: "Les dinosaures sont attirés par les cadavres. En détruire un supprime l’appât — mais aussi les preuves. Que cachez-vous, Dr Aris ?" },
                    badge: { pt: '✦ Desbloqueado: Cadáver Destruído', en: '✦ Unlocked: Corpse Destroyed' , fr: "✦ Débloqué : cadavre détruit" }
                }
            ]
        };;
