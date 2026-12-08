/* ============================================================
   NERXPAY — База игр (Финальная версия с вашими ссылками)
   ============================================================ */

const GAMES = [
  // ===== ШУТЕРЫ =====
  {id:'cs2',        name:'CS2',                    img:'https://cdn.cloudflare.steamstatic.com/steam/apps/730/library_600x900.jpg', cat:'shooter', tag:'TOP',    popularity:100, color:'#f0a020'},
  {id:'valorant',   name:'Valorant',               img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeqEFa66DFM-LspUk6EhQA5rDf6GB7IAmGbCV7e9KANQ&s=10', cat:'shooter', tag:'TOP',    popularity:96,  color:'#ff4655'},
  {id:'pubg',       name:'PUBG',                   img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZOOQtZmOhqWDSa6lLguek9azoAiv0Q5-8azerZG3jLQ&s=10',    popularity:88,  color:'#f2a900'},
  {id:'apex',       name:'Apex Legends',           img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/library_600x900.jpg', cat:'shooter', popularity:80,  color:'#da292a'},
  {id:'warzone',    name:'Call of Duty: Warzone',  img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1962663/library_600x900.jpg', cat:'shooter', popularity:82,  color:'#a3a3a3'},
  {id:'overwatch',  name:'Overwatch 2',            img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXgNEgklJIUspgm0LNbrD9-fa6yK3sFltJyk0xD2xz0Q&s=10', cat:'shooter', popularity:70,  color:'#f99e1a'},
  {id:'r6',         name:'Rainbow Six Siege',      img:'https://cdn.cloudflare.steamstatic.com/steam/apps/359550/library_600x900.jpg', cat:'shooter', popularity:72,  color:'#1a5ea8'},
  {id:'tarkov',     name:'Escape from Tarkov',     img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS98atiZBlLbXm8YwrbicLPxSdW9mkDsINKlwf15hUvEg&s=10', cat:'shooter', popularity:75,  color:'#8b7355'},
  {id:'destiny2',   name:'Destiny 2',              img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr2Sx8R16rpmWYV4NMgRmJ_2fzp_jgswndWOxwRCC-Ow&s=10', cat:'shooter', popularity:60,  color:'#4a90c2'},
  {id:'warframe',   name:'Warframe',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/230410/library_600x900.jpg', cat:'shooter', popularity:58,  color:'#0d1a2b'},
  {id:'crossfire',  name:'CrossFire',              img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQP1WQXrL9Ub-jihkPVJB6AqIYPDnmVYyAgaIkv5Ainw&s=10', cat:'shooter', popularity:40,  color:'#c8102e'},
  {id:'hunt',       name:'Hunt: Showdown',         img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRb1-DxjUzg2hb6NeIpNjfs2PjAin9mS66DlR-X67-30w&s=10', cat:'shooter', popularity:45,  color:'#7a5c3a'},

  // ===== MOBA =====
  {id:'dota2',      name:'Dota 2',                 img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtl6QxL0xV2Sen_S9dnyM5qnbIzNJSFZpSH_7uAfHuJQ&s=10', cat:'moba',    tag:'TOP',    popularity:98,  color:'#c23c2a'},
  {id:'lol',        name:'League of Legends',      img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo6qWVOmfeqZ_cPQ8w46kRat-vFeS5pzNt4dimW8IpBw&s=10', cat:'moba',    tag:'TOP',    popularity:97,  color:'#c8aa6e'},
  {id:'smite',      name:'SMITE',                  img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjg3iq6SgaZ8zYSDOyynzeSruH2IVcaI1w6nYQ0DJCAg&s=10', cat:'moba',    popularity:35,  color:'#00b4d8'},
  {id:'hots',       name:'Heroes of the Storm',    img:'https://gfn.am/en/games/media/images/art_im_TCGZwwp.2e16d0ba.fill-308x308.format-webp.webpquality-50.webp', cat:'moba',    popularity:30,  color:'#4a5db5'},
  {id:'mlbb',       name:'Mobile Legends',         img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsE9S5p_vluOEZLztACC32Sp4MwkafRQ0edtGaqwZFkA&s=10', cat:'moba',    tag:'TOP',    popularity:85,  color:'#2c5f9e'},

  // ===== RPG / MMO =====
  {id:'genshin',    name:'Genshin Impact',         img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRa8fHmcHxlOcS_dt_euIf9r-t_BaZZIvjjGcV4KjKisQ&s=10', cat:'rpg',     tag:'TOP',    popularity:95,  color:'#dcbfa0'},
  {id:'hsr',        name:'Honkai: Star Rail',      img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQG7a5hW6xdVemSdCCzWx3LYYLkeA_G0S1HbFavaeOSWg&s', cat:'rpg',     tag:'TOP',    popularity:90,  color:'#7c6df2'},
  {id:'wow',        name:'World of Warcraft',      img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQveI9WnQ6rjxUb_ntpRS9obpUYaxZ_rSA1Yd5i4OU_Yw&s=10', cat:'mmo',     popularity:78,  color:'#b8860b'},
  {id:'ff14',       name:'Final Fantasy XIV',      img:'https://cdn.cloudflare.steamstatic.com/steam/apps/39210/library_600x900.jpg', cat:'mmo',     popularity:74,  color:'#7b68ee'},
  {id:'eso',        name:'Elder Scrolls Online',   img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHF6ysHRzJqouZp9Y0V2y-UCP8A9Vwof6SgYDZHnlKXg&s=10', cat:'mmo',     popularity:62,  color:'#8a6d3b'},
  {id:'gw2',        name:'Guild Wars 2',           img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1284210/library_600x900.jpg', cat:'mmo',     popularity:55,  color:'#c0392b'},
  {id:'bdo',        name:'Black Desert',           img:'https://cdn.cloudflare.steamstatic.com/steam/apps/582660/library_600x900.jpg', cat:'mmo',     popularity:60,  color:'#2c3e50'},
  {id:'albion',     name:'Albion Online',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/761890/library_600x900.jpg', cat:'mmo',     popularity:48,  color:'#7f8c8d'},
  {id:'eve',        name:'EVE Online',             img:'https://cdn.cloudflare.steamstatic.com/steam/apps/8500/library_600x900.jpg', cat:'mmo',     popularity:42,  color:'#3a5a80'},
  {id:'runescape',  name:'RuneScape',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1343400/library_600x900.jpg', cat:'mmo',     popularity:45,  color:'#a0522d'},
  {id:'osrs',       name:'Old School RS',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1343370/library_600x900.jpg', cat:'mmo',     popularity:52,  color:'#8b4513'},
  {id:'lostark',    name:'Lost Ark',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1599340/library_600x900.jpg', cat:'mmo',     popularity:58,  color:'#1abc9c'},
  {id:'neworld',    name:'New World',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1063730/library_600x900.jpg', cat:'mmo',     popularity:50,  color:'#2e86c1'},
  {id:'terraria',   name:'Terraria',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/105600/library_600x900.jpg', cat:'sandbox', popularity:65,  color:'#27ae60'},

  // ===== RPG Одиночные =====
  {id:'eldenring',  name:'Elden Ring',             img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxT8IIOHqOO1oIGE6Jp_RNgNUft7OsEa7wn5ID22W9Ug&s=10', cat:'rpg',     tag:'TOP',    popularity:88,  color:'#c9a227'},
  {id:'bg3',        name:"Baldur's Gate 3",        img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1086940/library_600x900.jpg', cat:'rpg',     tag:'TOP',    popularity:92,  color:'#8e44ad'},
  {id:'cyberpunk',  name:'Cyberpunk 2077',         img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900.jpg', cat:'rpg',     popularity:76,  color:'#f39c12'},
  {id:'witcher3',   name:'The Witcher 3',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/292030/library_600x900.jpg', cat:'rpg',     popularity:80,  color:'#922b21'},
  {id:'skyrim',     name:'Skyrim',                 img:'https://cdn.cloudflare.steamstatic.com/steam/apps/489830/library_600x900.jpg', cat:'rpg',     popularity:70,  color:'#6c7a89'},
  {id:'fallout4',   name:'Fallout 4',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/377160/library_600x900.jpg', cat:'rpg',     popularity:62,  color:'#d4ac0d'},
  {id:'starfield',  name:'Starfield',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1716740/library_600x900.jpg', cat:'rpg',     popularity:55,  color:'#34495e'},
  {id:'hogwarts',   name:'Hogwarts Legacy',        img:'https://cdn.cloudflare.steamstatic.com/steam/apps/990080/library_600x900.jpg', cat:'rpg',     popularity:68,  color:'#7d6608'},
  {id:'diablo4',    name:'Diablo IV',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2344520/library_600x900.jpg', cat:'rpg',     popularity:72,  color:'#8b0000'},
  {id:'pathofexile',name:'Path of Exile',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/238960/library_600x900.jpg', cat:'rpg',     popularity:64,  color:'#a67c00'},

  // ===== ПЕСОЧНИЦЫ =====
  {id:'minecraft',  name:'Minecraft',              img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEJ_bOQ--WB0OkkznE6kpHkaFnqSCxj-yW6ZM39d_nwhziTtcAfKSPXWKFfaSh5KBpKiKPuujMgIlsIp18Kll3xd4uP5Im59eHWjs8y_g&s=10', cat:'sandbox', tag:'TOP',    popularity:99,  color:'#3d8b3d'},
  {id:'roblox',     name:'Roblox',                 img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9-ZL3DqRpijj1RpmLxFUEK8ib658GxGZWq4bGhGSt8w&s=10', cat:'sandbox', tag:'TOP',    popularity:94,  color:'#e2231a'},
  {id:'palworld',   name:'Palworld',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1623730/library_600x900.jpg', cat:'sandbox', popularity:77,  color:'#e67e22'},
  {id:'valheim',    name:'Valheim',                img:'https://cdn.cloudflare.steamstatic.com/steam/apps/892970/library_600x900.jpg', cat:'sandbox', popularity:56,  color:'#7f8c8d'},
  {id:'gmod',       name:"Garry's Mod",            img:'https://cdn.cloudflare.steamstatic.com/steam/apps/4000/library_600x900.jpg', cat:'sandbox', popularity:50,  color:'#d35400'},
  {id:'rust',       name:'Rust',                   img:'https://cdn.cloudflare.steamstatic.com/steam/apps/252490/library_600x900.jpg', cat:'survival',popularity:73,  color:'#8b5a2b'},
  {id:'ark',        name:'ARK: Survival',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/346110/library_600x900.jpg', cat:'survival',popularity:58,  color:'#229954'},
  {id:'dayz',       name:'DayZ',                   img:'https://cdn.cloudflare.steamstatic.com/steam/apps/221100/library_600x900.jpg', cat:'survival',popularity:48,  color:'#6e2c00'},

  // ===== СПОРТ / ГОНКИ =====
  {id:'fifa24',     name:'EA FC 24',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2195250/library_600x900.jpg', cat:'sport',   tag:'TOP',    popularity:85,  color:'#1a7a2e'},
  {id:'fifa25',     name:'EA FC 25',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2669320/library_600x900.jpg', cat:'sport',   tag:'TOP',    popularity:82,  color:'#25a244'},
  {id:'nba2k',      name:'NBA 2K',                 img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2338770/library_600x900.jpg', cat:'sport',   popularity:65,  color:'#e67e22'},
  {id:'nhl',        name:'NHL 24',                 img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3vOOJ9QY2782P84jHOyPc0W0CmFTKgiuRKSaMC8dRgA&s=10', cat:'sport',   popularity:42,  color:'#2c3e50'},
  {id:'ufc',        name:'UFC 5',                  img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSC_b6LOjOOoWOBjLiPNNL3oKieB-L_GQ3FAxApRMgBrA&s=10', cat:'sport',   popularity:50,  color:'#c0392b'},
  {id:'wwe',        name:'WWE 2K',                 img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3KGDCED3fLsuvpvjsfVKrxAn7zW-s0dqmCPu0yzPZIQ&s=10', cat:'sport',   popularity:45,  color:'#7b241c'},
  {id:'f1',         name:'F1 24',                  img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2488620/library_600x900.jpg', cat:'sport',   popularity:55,  color:'#e10600'},
  {id:'rocketleague',name:'Rocket League',         img:'https://cdn.cloudflare.steamstatic.com/steam/apps/252950/library_600x900.jpg', cat:'sport',   popularity:68,  color:'#1b4f8a'},
  {id:'farming',    name:'Farming Simulator',      img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1248130/library_600x900.jpg', cat:'sim',     popularity:38,  color:'#7cb342'},

  // ===== СИМУЛЯТОРЫ =====
  {id:'sims4',      name:'The Sims 4',             img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1222670/library_600x900.jpg', cat:'sim',     popularity:70,  color:'#5b9bd5'},
  {id:'cities',     name:'Cities: Skylines',       img:'https://cdn.cloudflare.steamstatic.com/steam/apps/255710/library_600x900.jpg', cat:'sim',     popularity:52,  color:'#4a7fa3'},
  {id:'ets2',       name:'Euro Truck Sim 2',       img:'https://cdn.cloudflare.steamstatic.com/steam/apps/227300/library_600x900.jpg', cat:'sim',     popularity:60,  color:'#a67c52'},
  {id:'beamng',     name:'BeamNG.drive',           img:'https://cdn.cloudflare.steamstatic.com/steam/apps/284160/library_600x900.jpg', cat:'sim',     popularity:56,  color:'#7f8c8d'},
  {id:'stardew',    name:'Stardew Valley',         img:'https://cdn.cloudflare.steamstatic.com/steam/apps/413150/library_600x900.jpg', cat:'sim',     popularity:66,  color:'#e8b84b'},

  // ===== ЭКШН =====
  {id:'gta5',       name:'GTA V',                  img:'https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_600x900.jpg', cat:'action',  tag:'TOP',    popularity:93,  color:'#3a7d3a'},
  {id:'gta6',       name:'GTA VI',                 img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKfDetl0I0QyoidImHDuppIK7st01mXYAziCMI_MWVyA&s=10', cat:'action',  tag:'NEW',    popularity:99,  color:'#ff6b9d'},
  {id:'rdr2',       name:'Red Dead Redemption 2',  img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1174180/library_600x900.jpg', cat:'action',  popularity:78,  color:'#8b0000'},
  {id:'watchdogs',  name:'Watch Dogs',             img:'https://thumb.wikimedia.org/wikipedia/ru/thumb/1/13/Watch_Dogs_-_PC.jpeg/960px-Watch_Dogs_-_PC.jpeg?utm_source=ru.wikipedia.org&utm_campaign=parser&utm_content=thumbnail', cat:'action',  popularity:40,  color:'#34495e'},
  {id:'saintsrow',  name:"Saints Row",             img:'https://cdn.cloudflare.steamstatic.com/steam/apps/742420/library_600x900.jpg', cat:'action',  popularity:35,  color:'#8e44ad'},
  {id:'mafia',      name:'Mafia',                  img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1030840/library_600x900.jpg', cat:'action',  popularity:42,  color:'#2c3e50'},

  // ===== БАТЛ-РОЯЛЬ =====
  {id:'fortnite',   name:'Fortnite',               img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQY5dHK4jUzXyqAfnoQQfSdh1w1F6E2CY0zYpF1_2-Cw&s=10', cat:'battle',  tag:'TOP',    popularity:94,  color:'#00b4ff'},
  {id:'freefire',   name:'Free Fire',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1047000/library_600x900.jpg', cat:'battle',  popularity:75,  color:'#ff4500'},
  {id:'standoff',   name:'Standoff 2',             img:'https://play-lh.googleusercontent.com/ZkqAnO0IfcLGSln-tZfFXSrnUPs9aOrjBokhHB6BIEv6_UCfdQISbGnQztK80ceCZ915U3Pkj-ZeLH9xTVUzFw', cat:'battle',  popularity:52,  color:'#c0392b'},

  // ===== ФАЙТИНГИ =====
  {id:'tekken',     name:'Tekken 8',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1778820/library_600x900.jpg', cat:'fight',   popularity:58,  color:'#8b0000'},
  {id:'streetfighter',name:'Street Fighter 6',     img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1364780/library_600x900.jpg', cat:'fight',   popularity:54,  color:'#b8860b'},
  {id:'mk1',        name:'Mortal Kombat 1',        img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1971870/library_600x900.jpg', cat:'fight',   popularity:60,  color:'#8b1a1a'},
  {id:'smash',      name:'Smash Bros',             img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1086940/library_600x900.jpg', cat:'fight',   popularity:48,  color:'#d32f2f'},

  // ===== PARTY =====
  {id:'amongus',    name:'Among Us',               img:'https://cdn.cloudflare.steamstatic.com/steam/apps/945360/library_600x900.jpg', cat:'party',   popularity:45,  color:'#c62828'},
  {id:'fallguys',   name:'Fall Guys',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1097150/library_600x900.jpg', cat:'party',   popularity:40,  color:'#e91e63'},

  // ===== МОБИЛЬНЫЕ =====
  {id:'brawlstars', name:'Brawl Stars',            img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiw_u8NRYQISE7WUNm2dwlPUjUXjQ6BIL5pP1rrm28kw&s=10', cat:'mobile',  tag:'TOP',    popularity:88,  color:'#ffcc00'},
  {id:'clashroyale',name:'Clash Royale',           img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2349640/library_600x900.jpg', cat:'mobile',  popularity:72,  color:'#2196f3'},
  {id:'coc',        name:'Clash of Clans',         img:'https://cdn.cloudflare.steamstatic.com/steam/apps/2349640/library_600x900.jpg', cat:'mobile',  popularity:75,  color:'#8d6e63'},
  {id:'pubgm',      name:'PUBG Mobile',            img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbo43wMreXqV_EQfb4jvrWQbrRPCZRnSgS-1wqYjJkOA&s=10', cat:'mobile',  popularity:80,  color:'#f9a825'},
  {id:'growtopia',  name:'Growtopia',              img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1623730/library_600x900.jpg', cat:'mobile',  popularity:35,  color:'#4caf50'},
  {id:'codm',       name:'COD Mobile',             img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1962663/library_600x900.jpg', cat:'mobile',  popularity:68,  color:'#263238'},

  // ===== СЕРВИСЫ =====
  {id:'tg',         name:'Telegram Stars',         img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRnrcZMiFllz3c-m0NlecQjlPMXb6fZ5Xq5vr3WRlAEMg&s=10', cat:'service', tag:'TOP',    popularity:90,  color:'#229ed9'},
  {id:'steam',      name:'Steam Wallet',           img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQBKAodErSwtb5WoVJn_XyMY5vW-8aAMJnyuY1lDWLFQ&s=10', cat:'service', popularity:85,  color:'#1b2838'},
  {id:'psn',        name:'PlayStation',            img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1599340/library_600x900.jpg', cat:'service', popularity:70,  color:'#003791'},
  {id:'xbox',       name:'Xbox',                   img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900.jpg', cat:'service', popularity:65,  color:'#107c10'},
  {id:'nintendo',   name:'Nintendo eShop',         img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1086940/library_600x900.jpg', cat:'service', popularity:55,  color:'#e60012'},
  {id:'discord',    name:'Discord Nitro',          img:'https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900.jpg', cat:'service', popularity:78,  color:'#5865f2'},
];

const GAMES_MAP = {};
GAMES.forEach(g => GAMES_MAP[g.id] = g);

const GAMES_BY_CAT = {};
GAMES.forEach(g => {
  if(!GAMES_BY_CAT[g.cat]) GAMES_BY_CAT[g.cat] = [];
  GAMES_BY_CAT[g.cat].push(g);
});

const GAMES_TOP = [...GAMES].sort((a,b) => b.popularity - a.popularity);