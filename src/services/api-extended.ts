import { api } from "./api"

// Extended API service with comprehensive CRUD operations
export class ApiService {
  // Groups
  static async getGroups() {
    const { data } = await api.get("/groups")
    return data
  }

  static async getGroup(id: string) {
    const { data } = await api.get(`/groups/${id}`)
    return data
  }

  static async createGroup(groupData: { name: string; description?: string }) {
    const { data } = await api.post("/groups", groupData)
    return data
  }

  static async updateGroup(id: string, groupData: { name: string; description?: string }) {
    const { data } = await api.put(`/groups/${id}`, groupData)
    return data
  }

  static async deleteGroup(id: string) {
    const { data } = await api.delete(`/groups/${id}`)
    return data
  }

  // Teams
  static async getTeams(groupId?: string) {
    const endpoint = groupId ? `/groups/${groupId}/teams` : "/teams"
    const { data } = await api.get(endpoint)
    return data
  }

  static async getTeam(id: string) {
    const { data } = await api.get(`/teams/${id}`)
    return data
  }

  static async createTeam(teamData: { name: string; group: string; description?: string }) {
    const { data } = await api.post("/teams", teamData)
    return data
  }

  static async updateTeam(id: string, teamData: { name: string; group: string; description?: string }) {
    const { data } = await api.put(`/teams/${id}`, teamData)
    return data
  }

  static async deleteTeam(id: string) {
    const { data } = await api.delete(`/teams/${id}`)
    return data
  }

  // Players
  static async getPlayers(teamId?: string) {
    const endpoint = teamId ? `/teams/${teamId}/players` : "/players"
    const { data } = await api.get(endpoint)
    return data
  }

  static async getPlayer(id: string) {
    const { data } = await api.get(`/players/${id}`)
    return data
  }

  static async createPlayer(playerData: { name: string; teamId: string; position?: string; jerseyNumber?: number }) {
    const { data } = await api.post("/players", playerData)
    return data
  }

  static async updatePlayer(id: string, playerData: { name: string; teamId: string; position?: string; jerseyNumber?: number }) {
    const { data } = await api.put(`/players/${id}`, playerData)
    return data
  }

  static async deletePlayer(id: string) {
    const { data } = await api.delete(`/players/${id}`)
    return data
  }

  // Matches
  static async getMatches(groupId?: string) {
    const endpoint = groupId ? `/groups/${groupId}/matches` : "/matches"
    const { data } = await api.get(endpoint)
    return data
  }

  static async getMatch(id: string) {
    const { data } = await api.get(`/matches/${id}`)
    return data
  }

  static async createMatch(matchData: {
    homeTeamId: string
    awayTeamId: string
    scheduledAt: string
    venue?: string
    group: string
  }) {
    const { data } = await api.post("/matches", matchData)
    return data
  }

  static async updateMatch(id: string, matchData: {
    homeTeamId: string
    awayTeamId: string
    scheduledAt: string
    venue?: string
    group: string
    homeScore?: number
    awayScore?: number
    status?: "scheduled" | "in_progress" | "completed" | "cancelled"
  }) {
    const { data } = await api.put(`/matches/${id}`, matchData)
    return data
  }

  static async deleteMatch(id: string) {
    const { data } = await api.delete(`/matches/${id}`)
    return data
  }

  // Authentication
  static async login(credentials: { email: string; password: string }) {
    const { data } = await api.post("/auth/login", credentials)
    return data
  }

  static async register(userData: { name: string; email: string; password: string }) {
    const { data } = await api.post("/auth/register", userData)
    return data
  }

  static async logout() {
    const { data } = await api.post("/auth/logout")
    return data
  }

  static async refreshToken() {
    const { data } = await api.post("/auth/refresh")
    return data
  }

  // Rankings
  static async getRankings(groupId?: string) {
    const endpoint = groupId ? `/groups/${groupId}/rankings` : "/rankings"
    const { data } = await api.get(endpoint)
    return data
  }

  // Statistics
  static async getStatistics() {
    const { data } = await api.get("/statistics")
    return data
  }

  // File uploads
  static async uploadFile(file: File, endpoint: string) {
    const formData = new FormData()
    formData.append("file", file)
    
    const { data } = await api.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return data
  }
}
