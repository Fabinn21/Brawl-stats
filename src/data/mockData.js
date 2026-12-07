export const DEMO_NOTICE = 'Dados de demonstração — conecte seu token no .env para buscar TAGs reais.'

export const stats = [
  { key: 'players', label: 'Jogadores acompanhados', value: 12480, delta: 12.4 },
  { key: 'trophies', label: 'Troféus registrados', value: 48230150, delta: 8.1 },
  { key: 'brawlers', label: 'Brawlers disponíveis', value: 92, delta: 3.4 },
  { key: 'matches', label: 'Partidas analisadas', value: 1284390, delta: 15.7 },
]

export const rarities = {
  Inicial: { color: '#94A3B8', order: 1 },
  Raro: { color: '#34D399', order: 2 },
  'Super Raro': { color: '#38BDF8', order: 3 },
  Épico: { color: '#A855F7', order: 4 },
  Mítico: { color: '#F87171', order: 5 },
  Lendário: { color: '#FFD43B', order: 6 },
}

export const roles = ['Atirador', 'Tanque', 'Assassino', 'Suporte', 'Controle']

export const brawlers = [
  { id: 16000000, name: 'Shelly', rarity: 'Inicial', role: 'Detonador', popularity: 94, color: '#F59E0B' },
  { id: 16000001, name: 'Colt', rarity: 'Raro', role: 'Detonador', popularity: 87, color: '#38BDF8' },
  { id: 16000002, name: 'Bull', rarity: 'Raro', role: 'Tanque', popularity: 80, color: '#38BDF8' },
  { id: 16000003, name: 'Brock', rarity: 'Raro', role: 'Atirador', popularity: 73, color: '#34D399' },
  { id: 16000007, name: 'Jessie', rarity: 'Raro', role: 'Controle', popularity: 66, color: '#34D399' },
  { id: 16000008, name: 'Nita', rarity: 'Raro', role: 'Controle', popularity: 59, color: '#34D399' },
  { id: 16000009, name: 'Dynamike', rarity: 'Raro', role: 'Detonador', popularity: 52, color: '#34D399' },
  { id: 16000010, name: 'El Primo', rarity: 'Raro', role: 'Tanque', popularity: 45, color: '#34D399' },
  { id: 16000024, name: 'Rosa', rarity: 'Raro', role: 'Tanque', popularity: 38, color: '#22C55E' },
  { id: 16000004, name: 'Rico', rarity: 'Super Raro', role: 'Detonador', popularity: 89, color: '#38BDF8' },
  { id: 16000006, name: 'Barley', rarity: 'Super Raro', role: 'Controle', popularity: 82, color: '#38BDF8' },
  { id: 16000013, name: 'Poco', rarity: 'Super Raro', role: 'Suporte', popularity: 75, color: '#F472B6' },
  { id: 16000016, name: 'Pam', rarity: 'Super Raro', role: 'Suporte', popularity: 68, color: '#38BDF8' },
  { id: 16000017, name: 'Frank', rarity: 'Super Raro', role: 'Tanque', popularity: 61, color: '#38BDF8' },
  { id: 16000019, name: 'Darryl', rarity: 'Super Raro', role: 'Tanque', popularity: 54, color: '#38BDF8' },
  { id: 16000020, name: 'Penny', rarity: 'Super Raro', role: 'Controle', popularity: 47, color: '#38BDF8' },
  { id: 16000022, name: 'Carl', rarity: 'Super Raro', role: 'Controle', popularity: 40, color: '#38BDF8' },
  { id: 16000025, name: 'Jacky', rarity: 'Super Raro', role: 'Tanque', popularity: 91, color: '#38BDF8' },
  { id: 16000027, name: '8-Bit', rarity: 'Super Raro', role: 'Detonador', popularity: 84, color: '#38BDF8' },
  { id: 16000031, name: 'Tick', rarity: 'Super Raro', role: 'Controle', popularity: 77, color: '#38BDF8' },
  { id: 16000015, name: 'Piper', rarity: 'Épico', role: 'Atirador', popularity: 70, color: '#FDBA74' },
  { id: 16000021, name: 'Bea', rarity: 'Épico', role: 'Atirador', popularity: 63, color: '#A855F7' },
  { id: 16000026, name: 'Emz', rarity: 'Épico', role: 'Controle', popularity: 56, color: '#A855F7' },
  { id: 16000028, name: 'Gale', rarity: 'Épico', role: 'Controle', popularity: 49, color: '#A855F7' },
  { id: 16000029, name: 'Nani', rarity: 'Épico', role: 'Atirador', popularity: 42, color: '#A855F7' },
  { id: 16000030, name: 'Edgar', rarity: 'Épico', role: 'Assassino', popularity: 93, color: '#FB7185' },
  { id: 16000034, name: 'Colette', rarity: 'Épico', role: 'Detonador', popularity: 86, color: '#A855F7' },
  { id: 16000035, name: 'Lou', rarity: 'Épico', role: 'Controle', popularity: 79, color: '#A855F7' },
  { id: 16000037, name: 'Belle', rarity: 'Épico', role: 'Atirador', popularity: 72, color: '#A855F7' },
  { id: 16000039, name: 'Ash', rarity: 'Épico', role: 'Tanque', popularity: 65, color: '#A855F7' },
  { id: 16000041, name: 'Lola', rarity: 'Épico', role: 'Detonador', popularity: 58, color: '#A855F7' },
  { id: 16000043, name: 'Sam', rarity: 'Épico', role: 'Tanque', popularity: 51, color: '#A855F7' },
  { id: 16000045, name: 'Bonnie', rarity: 'Épico', role: 'Atirador', popularity: 44, color: '#A855F7' },
  { id: 16000048, name: 'Maisie', rarity: 'Épico', role: 'Detonador', popularity: 37, color: '#A855F7' },
  { id: 16000050, name: 'Hank', rarity: 'Épico', role: 'Tanque', popularity: 88, color: '#A855F7' },
  { id: 16000051, name: 'Pearl', rarity: 'Épico', role: 'Detonador', popularity: 81, color: '#A855F7' },
  { id: 16000053, name: 'Larry & Lawrie', rarity: 'Épico', role: 'Controle', popularity: 74, color: '#A855F7' },
  { id: 16000055, name: 'Angelo', rarity: 'Épico', role: 'Atirador', popularity: 67, color: '#A855F7' },
  { id: 16000057, name: 'Berry', rarity: 'Épico', role: 'Suporte', popularity: 60, color: '#A855F7' },
  { id: 16000011, name: 'Mortis', rarity: 'Mítico', role: 'Assassino', popularity: 53, color: '#EF4444' },
  { id: 16000014, name: 'Tara', rarity: 'Mítico', role: 'Controle', popularity: 46, color: '#C084FC' },
  { id: 16000018, name: 'Gene', rarity: 'Mítico', role: 'Controle', popularity: 39, color: '#EF4444' },
  { id: 16000032, name: 'Max', rarity: 'Mítico', role: 'Suporte', popularity: 90, color: '#EF4444' },
  { id: 16000033, name: 'Mr. P', rarity: 'Mítico', role: 'Controle', popularity: 83, color: '#EF4444' },
  { id: 16000036, name: 'Byron', rarity: 'Mítico', role: 'Suporte', popularity: 76, color: '#EF4444' },
  { id: 16000038, name: 'Squeak', rarity: 'Mítico', role: 'Controle', popularity: 69, color: '#EF4444' },
  { id: 16000040, name: 'Griff', rarity: 'Mítico', role: 'Detonador', popularity: 62, color: '#EF4444' },
  { id: 16000044, name: 'Buster', rarity: 'Mítico', role: 'Tanque', popularity: 55, color: '#EF4444' },
  { id: 16000046, name: 'Otis', rarity: 'Mítico', role: 'Controle', popularity: 48, color: '#EF4444' },
  { id: 16000047, name: 'R-T', rarity: 'Mítico', role: 'Detonador', popularity: 41, color: '#EF4444' },
  { id: 16000049, name: 'Willow', rarity: 'Mítico', role: 'Controle', popularity: 92, color: '#EF4444' },
  { id: 16000052, name: 'Chuck', rarity: 'Mítico', role: 'Detonador', popularity: 85, color: '#EF4444' },
  { id: 16000054, name: 'Charlie', rarity: 'Mítico', role: 'Controle', popularity: 78, color: '#EF4444' },
  { id: 16000056, name: 'Melodie', rarity: 'Mítico', role: 'Assassino', popularity: 71, color: '#EF4444' },
  { id: 16000058, name: 'Clancy', rarity: 'Mítico', role: 'Detonador', popularity: 64, color: '#EF4444' },
  { id: 16000059, name: 'Moe', rarity: 'Mítico', role: 'Detonador', popularity: 57, color: '#EF4444' },
  { id: 16000060, name: 'Juju', rarity: 'Mítico', role: 'Controle', popularity: 50, color: '#EF4444' },
  { id: 16000061, name: 'Meeple', rarity: 'Mítico', role: 'Controle', popularity: 43, color: '#EF4444' },
  { id: 16000005, name: 'Spike', rarity: 'Lendário', role: 'Detonador', popularity: 94, color: '#84CC16' },
  { id: 16000012, name: 'Crow', rarity: 'Lendário', role: 'Assassino', popularity: 87, color: '#8B5CF6' },
  { id: 16000023, name: 'Leon', rarity: 'Lendário', role: 'Assassino', popularity: 80, color: '#14B8A6' },
  { id: 16000042, name: 'Sandy', rarity: 'Lendário', role: 'Controle', popularity: 73, color: '#FFD43B' },
  { id: 16000062, name: 'Amber', rarity: 'Lendário', role: 'Controle', popularity: 66, color: '#FFD43B' },
  { id: 16000063, name: 'Meg', rarity: 'Lendário', role: 'Tanque', popularity: 59, color: '#FFD43B' },
  { id: 16000064, name: 'Cordelius', rarity: 'Lendário', role: 'Assassino', popularity: 52, color: '#FFD43B' },
  { id: 16000065, name: 'Chester', rarity: 'Lendário', role: 'Detonador', popularity: 45, color: '#FFD43B' },
  { id: 16000066, name: 'Kit', rarity: 'Lendário', role: 'Suporte', popularity: 38, color: '#FFD43B' },
  { id: 16000067, name: 'Draco', rarity: 'Lendário', role: 'Tanque', popularity: 89, color: '#FFD43B' },
  { id: 16000068, name: 'Kenji', rarity: 'Lendário', role: 'Assassino', popularity: 82, color: '#FFD43B' },
]
export const players = [
  {
    id: 'p1',
    name: 'NovaStrike',
    tag: '#8Q2P0YL',
    iconId: 28000000,
    trophies: 78240,
    delta: 312,
    color: '#9333EA',
    region: 'BR',
    club: 'Aurora Esports',
    favoriteBrawler: 16000023,
    wins: 14820,
    winRate: 61.4,
    matches: 24140,
    level: 312,
    brawlerRoster: [
      { id: 16000023, name: 'Leon', trophies: 1250, highestTrophies: 1320, power: 11, rank: 34 },
      { id: 16000010, name: 'El Primo', trophies: 1140, highestTrophies: 1200, power: 11, rank: 32 },
      { id: 16000002, name: 'Bull', trophies: 1050, highestTrophies: 1100, power: 11, rank: 30 },
    ],
  },
  {
    id: 'p2',
    name: 'LunaBlitz',
    tag: '#2VJ9QRG',
    iconId: 28000001,
    trophies: 75610,
    delta: 198,
    color: '#38BDF8',
    region: 'BR',
    club: 'Lua Cheia',
    favoriteBrawler: 16000005,
    wins: 13990,
    winRate: 59.2,
    matches: 23630,
    level: 298,
    brawlerRoster: [
      { id: 16000005, name: 'Spike', trophies: 1180, highestTrophies: 1240, power: 11, rank: 33 },
      { id: 16000015, name: 'Piper', trophies: 1090, highestTrophies: 1150, power: 11, rank: 31 },
    ],
  },
  {
    id: 'p3',
    name: 'CaptainPixel',
    tag: '#9LLC2UP',
    iconId: 28000002,
    trophies: 73905,
    delta: -86,
    color: '#F59E0B',
    region: 'Global',
    club: 'Pixel Squad',
    favoriteBrawler: 16000012,
    wins: 13210,
    winRate: 57.8,
    matches: 22850,
    level: 287,
    brawlerRoster: [
      { id: 16000012, name: 'Crow', trophies: 1120, highestTrophies: 1180, power: 11, rank: 32 },
      { id: 16000002, name: 'Bull', trophies: 1020, highestTrophies: 1060, power: 10, rank: 29 },
    ],
  },
  {
    id: 'p4',
    name: 'ShadowFox',
    tag: '#P0Y8JQ2',
    iconId: 28000003,
    trophies: 71380,
    delta: 254,
    color: '#EF4444',
    region: 'Global',
    club: 'Midnight Den',
    favoriteBrawler: 16000014,
    wins: 12740,
    winRate: 56.1,
    matches: 22710,
    level: 276,
    brawlerRoster: [
      { id: 16000014, name: 'Mortis', trophies: 1150, highestTrophies: 1210, power: 11, rank: 33 },
    ],
  },
  {
    id: 'p5',
    name: 'TurboTaco',
    tag: '#2RRV8C9',
    iconId: 28000004,
    trophies: 69870,
    delta: 421,
    color: '#22C55E',
    region: 'BR',
    club: 'Taco Time',
    favoriteBrawler: 16000010,
    wins: 12330,
    winRate: 55.9,
    matches: 22060,
    level: 269,
    brawlerRoster: [
      { id: 16000010, name: 'El Primo', trophies: 1210, highestTrophies: 1250, power: 11, rank: 34 },
      { id: 16000013, name: 'Poco', trophies: 1040, highestTrophies: 1080, power: 10, rank: 30 },
    ],
  },
  {
    id: 'p6',
    name: 'NeonWitch',
    tag: '#YQ9J2LU',
    iconId: 28000005,
    trophies: 67420,
    delta: 0,
    color: '#F472B6',
    region: 'Global',
    club: 'Neon Coven',
    favoriteBrawler: 16000018,
    wins: 11870,
    winRate: 54.7,
    matches: 21700,
    level: 258,
    brawlerRoster: [
      { id: 16000018, name: 'Tara', trophies: 1060, highestTrophies: 1110, power: 11, rank: 30 },
    ],
  },
  {
    id: 'p7',
    name: 'BlazeKing',
    tag: '#8CUGQ0V',
    iconId: 28000006,
    trophies: 65190,
    delta: -143,
    color: '#FB923C',
    region: 'BR',
    club: 'Chama Viva',
    favoriteBrawler: 16000042,
    wins: 11260,
    winRate: 53.3,
    matches: 21130,
    level: 247,
    brawlerRoster: [
      { id: 16000042, name: 'Edgar', trophies: 1080, highestTrophies: 1140, power: 11, rank: 31 },
    ],
  },
  {
    id: 'p8',
    name: 'Frostbyte',
    tag: '#LP2Y9R0',
    iconId: 28000007,
    trophies: 62740,
    delta: 167,
    color: '#06B6D4',
    region: 'Global',
    club: 'Cold Boot',
    favoriteBrawler: 16000024,
    wins: 10740,
    winRate: 52.6,
    matches: 20420,
    level: 233,
    brawlerRoster: [
      { id: 16000024, name: 'Rosa', trophies: 1010, highestTrophies: 1050, power: 10, rank: 29 },
    ],
  },
]

export const currentUser = {
  name: 'Você (demo)',
  tag: '#DEMO000',
  iconId: 28000000,
  color: '#FFD43B',
  email: 'demo@brawlstats.app',
}

function buildHistory(days, start) {
  const today = new Date()
  let value = start
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (days - 1 - i))
    if (i > 0) value += 60 + Math.round(Math.sin(i * 1.7) * 45 + Math.cos(i * 0.6) * 25)
    return {
      weekday: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
      short: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      trophies: value,
    }
  })
}

const fullHistory = buildHistory(30, 22600)

export const trophyHistory = {
  7: fullHistory.slice(-7),
  14: fullHistory.slice(-14),
  30: fullHistory,
}

export const periodOptions = [
  { value: 7, label: '7 dias' },
  { value: 14, label: '14 dias' },
  { value: 30, label: '30 dias' },
]

export const modes = [
  { id: 'gems', name: 'Gemas', icon: 'Gem', color: '#A855F7', description: 'Colete e segure 10 gemas para vencer.' },
  { id: 'ball', name: 'Futebol Brawl', icon: 'CircleDot', color: '#38BDF8', description: 'Marque dois gols antes do adversário.' },
  { id: 'showdown', name: 'Combate', icon: 'Skull', color: '#34D399', description: 'Sobreviva até ser o último de pé.' },
  { id: 'heist', name: 'Assalto', icon: 'Lock', color: '#F87171', description: 'Destrua o cofre rival e proteja o seu.' },
  { id: 'bounty', name: 'Caçada', icon: 'Crosshair', color: '#FFD43B', description: 'Abata inimigos e acumule estrelas.' },
  { id: 'zone', name: 'Zona Estratégica', icon: 'Flag', color: '#FB923C', description: 'Controle as zonas para somar pontos.' },
]

export const maps = [
  { id: 'm1', name: 'Mina Cristalina', mode: 'gems', winRate: 54.2, pickRate: 18.4, recommended: [16000005, 16000013, 16000024], tip: 'Controle o centro e proteja quem carrega as gemas.' },
  { id: 'm2', name: 'Arena Neon', mode: 'ball', winRate: 52.7, pickRate: 22.1, recommended: [16000023, 16000010, 16000002], tip: 'Brawlers rápidos e tanques dominam as laterais e o gol.' },
  { id: 'm3', name: 'Deserto Sombrio', mode: 'showdown', winRate: 49.8, pickRate: 15.6, recommended: [16000012, 16000023, 16000018], tip: 'Use a vegetação alta para emboscadas.' },
  { id: 'm4', name: 'Cofre Central', mode: 'heist', winRate: 51.3, pickRate: 12.9, recommended: [16000001, 16000003, 16000002], tip: 'Dano alto derruba o cofre mais rápido.' },
  { id: 'm5', name: 'Ruínas Gélidas', mode: 'bounty', winRate: 53.1, pickRate: 17.3, recommended: [16000015, 16000003, 16000005], tip: 'Alcance longo e posição de topo valem estrelas.' },
  { id: 'm6', name: 'Ponte Rachada', mode: 'zone', winRate: 50.6, pickRate: 14.2, recommended: [16000010, 16000024, 16000000], tip: 'Tanques seguram a zona enquanto o time fecha a rota.' },
]

export const initialGoal = {
  title: 'Chegar a 30.000 troféus',
  target: 30000,
  current: 24350,
}

export const notifications = [
  { id: 'n1', title: 'Novo recorde!', text: 'NovaStrike ultrapassou 78 mil troféus (demo).', time: 'há 5 min', unread: true },
  { id: 'n2', title: 'Meta em andamento', text: 'Você está a poucos passos do próximo marco.', time: 'há 1 h', unread: true },
  { id: 'n3', title: 'Atualização de ranking', text: 'O ranking de demonstração foi atualizado.', time: 'ontem', unread: false },
]
