export interface Team {
  id: string
  name: string
  group: string
  logo?: string
  coach: string
  captain: string
  playerCount: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  points: number
}

export interface Player {
  id: string
  teamId: string
  name: string
  jerseyNumber: number
  position: string
  goals: number
  assists: number
  yellowCards: number
  redCards: number
  isGoalkeeper: boolean
}

export interface Match {
  id: string
  team1Id: string
  team2Id: string
  date: string
  time: string
  location: string
  stage: string
  group?: string
  score1?: number
  score2?: number
  status: "scheduled" | "live" | "finished"
}

export interface Goal {
  id: string
  matchId: string
  playerId: string
  teamId: string
  minute: number
  type: string
}

export interface Card {
  id: string
  matchId: string
  playerId: string
  teamId: string
  type: "yellow" | "red"
  minute: number
  reason: string
}

// Mock data for teams
export const mockTeams: Team[] = [
  {
    id: "1",
    name: "Lớp CNTT K18",
    group: "A",
    coach: "Nguyễn Văn A",
    captain: "Trần Văn B",
    playerCount: 15,
    wins: 3,
    draws: 1,
    losses: 0,
    goalsFor: 12,
    goalsAgainst: 4,
    points: 10,
  },
  {
    id: "2",
    name: "Lớp KTĐT K18",
    group: "A",
    coach: "Lê Văn C",
    captain: "Phạm Văn D",
    playerCount: 14,
    wins: 2,
    draws: 2,
    losses: 0,
    goalsFor: 10,
    goalsAgainst: 5,
    points: 8,
  },
  {
    id: "3",
    name: "Lớp KHMT K18",
    group: "A",
    coach: "Hoàng Văn E",
    captain: "Đỗ Văn F",
    playerCount: 15,
    wins: 2,
    draws: 1,
    losses: 1,
    goalsFor: 9,
    goalsAgainst: 7,
    points: 7,
  },
  {
    id: "4",
    name: "Lớp ATTT K18",
    group: "A",
    coach: "Vũ Văn G",
    captain: "Bùi Văn H",
    playerCount: 13,
    wins: 1,
    draws: 2,
    losses: 1,
    goalsFor: 6,
    goalsAgainst: 6,
    points: 5,
  },
  {
    id: "5",
    name: "Lớp HTTT K18",
    group: "A",
    coach: "Đinh Văn I",
    captain: "Ngô Văn J",
    playerCount: 14,
    wins: 0,
    draws: 0,
    losses: 4,
    goalsFor: 3,
    goalsAgainst: 18,
    points: 0,
  },
  {
    id: "6",
    name: "Giảng viên CNTT",
    group: "B",
    coach: "PGS.TS Nguyễn Văn K",
    captain: "TS. Trần Văn L",
    playerCount: 12,
    wins: 3,
    draws: 0,
    losses: 1,
    goalsFor: 14,
    goalsAgainst: 6,
    points: 9,
  },
  {
    id: "7",
    name: "Giảng viên KTĐT",
    group: "B",
    coach: "TS. Lê Văn M",
    captain: "ThS. Phạm Văn N",
    playerCount: 11,
    wins: 2,
    draws: 2,
    losses: 0,
    goalsFor: 11,
    goalsAgainst: 5,
    points: 8,
  },
  {
    id: "8",
    name: "Đội khách mời A",
    group: "B",
    coach: "Hoàng Văn O",
    captain: "Đỗ Văn P",
    playerCount: 15,
    wins: 2,
    draws: 1,
    losses: 1,
    goalsFor: 8,
    goalsAgainst: 7,
    points: 7,
  },
]

export const mockPlayers: Player[] = [
  {
    id: "1",
    teamId: "1",
    name: "Nguyễn Văn A",
    jerseyNumber: 10,
    position: "Tiền đạo",
    goals: 12,
    assists: 5,
    yellowCards: 1,
    redCards: 0,
    isGoalkeeper: false,
  },
  {
    id: "2",
    teamId: "1",
    name: "Trần Văn B",
    jerseyNumber: 1,
    position: "Thủ môn",
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isGoalkeeper: true,
  },
  {
    id: "3",
    teamId: "1",
    name: "Lê Văn C",
    jerseyNumber: 7,
    position: "Tiền vệ",
    goals: 5,
    assists: 8,
    yellowCards: 2,
    redCards: 0,
    isGoalkeeper: false,
  },
  {
    id: "4",
    teamId: "2",
    name: "Phạm Văn D",
    jerseyNumber: 9,
    position: "Tiền đạo",
    goals: 10,
    assists: 3,
    yellowCards: 1,
    redCards: 0,
    isGoalkeeper: false,
  },
  {
    id: "5",
    teamId: "2",
    name: "Hoàng Văn E",
    jerseyNumber: 1,
    position: "Thủ môn",
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isGoalkeeper: true,
  },
  {
    id: "6",
    teamId: "3",
    name: "Đỗ Văn F",
    jerseyNumber: 11,
    position: "Tiền đạo",
    goals: 9,
    assists: 4,
    yellowCards: 0,
    redCards: 0,
    isGoalkeeper: false,
  },
  {
    id: "7",
    teamId: "3",
    name: "Vũ Văn G",
    jerseyNumber: 5,
    position: "Hậu vệ",
    goals: 1,
    assists: 2,
    yellowCards: 3,
    redCards: 1,
    isGoalkeeper: false,
  },
  {
    id: "8",
    teamId: "4",
    name: "Bùi Văn H",
    jerseyNumber: 8,
    position: "Tiền vệ",
    goals: 4,
    assists: 6,
    yellowCards: 1,
    redCards: 0,
    isGoalkeeper: false,
  },
]

export const mockMatches: Match[] = [
  {
    id: "1",
    team1Id: "1",
    team2Id: "2",
    date: "2024-04-15",
    time: "14:00",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "A",
    score1: 2,
    score2: 1,
    status: "finished",
  },
  {
    id: "2",
    team1Id: "3",
    team2Id: "4",
    date: "2024-04-15",
    time: "15:30",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "A",
    score1: 3,
    score2: 2,
    status: "finished",
  },
  {
    id: "3",
    team1Id: "1",
    team2Id: "5",
    date: "2024-04-16",
    time: "14:00",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "A",
    status: "scheduled",
  },
  {
    id: "4",
    team1Id: "6",
    team2Id: "7",
    date: "2024-04-16",
    time: "15:30",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "B",
    score1: 1,
    score2: 1,
    status: "finished",
  },
  {
    id: "5",
    team1Id: "2",
    team2Id: "3",
    date: "2024-04-17",
    time: "14:00",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "A",
    status: "scheduled",
  },
  {
    id: "6",
    team1Id: "6",
    team2Id: "8",
    date: "2024-04-17",
    time: "15:30",
    location: "Sân bóng trường",
    stage: "Vòng bảng",
    group: "B",
    status: "live",
  },
]
