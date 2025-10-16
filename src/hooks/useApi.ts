"use client"

import { useMutation, useQuery, useQueryClient, type UseQueryOptions, type UseMutationOptions } from "@tanstack/react-query"
import { api } from "@/src/services/api"
import { toast } from "react-toastify"

// Generic hook for GET requests with caching
export function useApiQuery<T>(
  queryKey: string[],
  endpoint: string,
  options?: Omit<UseQueryOptions<T>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await api.get<T>(endpoint)
      return data
    },
    ...options,
  })
}

// Generic hook for mutations (POST, PUT, DELETE)
export function useApiMutation<TData, TVariables>(
  endpoint: string,
  method: "POST" | "PUT" | "DELETE" = "POST",
  options?: {
    invalidateQueries?: string[][]
    successMessage?: string
    errorMessage?: string
    onSuccess?: (data: TData) => void
    onError?: (error: Error) => void
  }
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (variables: TVariables) => {
      const response = await api.request<TData>({
        url: endpoint,
        method,
        data: variables,
      })
      return response.data
    },
    onSuccess: (data) => {
      // Invalidate related queries
      if (options?.invalidateQueries) {
        options.invalidateQueries.forEach((queryKey) => {
          queryClient.invalidateQueries({ queryKey })
        })
      }
      
      // Show success message
      if (options?.successMessage) {
        toast.success(options.successMessage)
      }
      
      // Call custom success handler
      options?.onSuccess?.(data)
    },
    onError: (error: Error) => {
      // Show error message
      if (options?.errorMessage) {
        toast.error(options.errorMessage)
      } else {
        toast.error(error.message)
      }
      
      // Call custom error handler
      options?.onError?.(error)
    },
  })
}

// API Response Types
interface ApiResponse<T> {
  http_code: number
  success: boolean
  message: string
  metadata: {
    page: number
    page_size: number
    total: number
  }
  data: T
}

interface Group {
  id: number
  created_at: string
  updated_at: string
  name: string
  description: string
}

interface Team {
  id: number
  group_id: number
  name: string
  type: "class" | "lecturer" | "guest"
  description: string
  logo_url: string
  created_at: string
  updated_at: string
}

interface Player {
  id: number
  team_id: number
  student_code: string
  name: string
  date_of_birth: string
  phone_number: string
  height: number
  weight: number
  position: "starter" | "substitute"
  role: string
  goals: number
  clean_sheets: number
  yellow_cards: number
  red_cards: number
  created_at: string
  updated_at: string
}

interface Match {
  id: number
  group_id: number
  team1_id: number
  team2_id: number
  stage: string
  date: string
  time: string
  location: string
  score1: number
  score2: number
  winner_id: number
  penalty1: number
  penalty2: number
  status: "upcoming" | "in_progress" | "completed" | "cancelled"
  created_at: string
  updated_at: string
}

interface Card {
  id: number
  match_id: number
  player_id: number
  type: "yellow" | "red"
  time: number
  created_at: string
  updated_at: string
}

interface Ranking {
  id: number
  group_id: number
  team_id: number
  points: number
  goals_for: number
  goals_against: number
  goal_difference: number
  matches_played: number
  created_at: string
  updated_at: string
}

// Statistics interfaces
interface RankingStats {
  total_rankings: number
  by_group: Array<{ group_id: number; count: number }>
  total_points: number
  total_goals_for: number
  total_goals_against: number
  total_matches: number
}

interface MatchStats {
  total_matches: number
  by_status: Array<{ status: string; count: number }>
  by_stage: Array<{ stage: string; count: number }>
  total_goals: number
}

interface GroupStats {
  total_groups: number
  groups_with_matches: number
  groups_with_rankings: number
}

interface PlayerStats {
  total_players: number
  by_position: Array<{ position: string; count: number }>
  by_team: Array<{ team_id: number; count: number }>
  total_goals: number
}

interface TeamStats {
  total_teams: number
  by_type: Array<{ type: string; count: number }>
}

// Specific hooks for common operations
export function useGroups() {
  return useApiQuery<ApiResponse<Group[]>>(["groups"], "/groups")
}

export function useTeams(groupId?: number) {
  return useApiQuery<ApiResponse<Team[]>>(
    ["teams", groupId?.toString() || "all"],
    groupId ? `/groups/${groupId}/teams` : "/teams-tournament"
  )
}

export function useTeamsWithPlayers(groupId?: number) {
  return useApiQuery<ApiResponse<Team[]>>(
    ["teams-with-players", groupId?.toString() || "all"],
    groupId ? `/groups/${groupId}/teams/with-players` : "/teams-tournament/with-players"
  )
}

export function useTeam(teamId: number) {
  return useApiQuery<ApiResponse<Team>>(
    ["team", teamId.toString()],
    `/teams-tournament/${teamId}`
  )
}

export function useTeamWithPlayers(teamId: number) {
  return useApiQuery<ApiResponse<Team>>(
    ["team-with-players", teamId.toString()],
    `/teams-tournament/${teamId}/with-players`
  )
}

// Player hooks
export function usePlayers() {
  return useApiQuery<ApiResponse<Player[]>>(["players"], "/players")
}

export function usePlayersByTeam(teamId: number) {
  return useApiQuery<ApiResponse<Player[]>>(
    ["players", "team", teamId.toString()],
    `/players/team/${teamId}`
  )
}

export function usePlayersByPosition(position: string) {
  return useApiQuery<ApiResponse<Player[]>>(
    ["players", "position", position],
    `/players/position/${position}`
  )
}

export function usePlayersByRole(role: string) {
  return useApiQuery<ApiResponse<Player[]>>(
    ["players", "role", role],
    `/players/role/${role}`
  )
}

export function usePlayersWithTeam() {
  return useApiQuery<ApiResponse<Player[]>>(
    ["players-with-team"],
    "/players/with-team"
  )
}

export function usePlayersWithCards() {
  return useApiQuery<ApiResponse<Player[]>>(
    ["players-with-cards"],
    "/players/with-cards"
  )
}

export function usePlayer(playerId: number) {
  return useApiQuery<ApiResponse<Player>>(
    ["player", playerId.toString()],
    `/players/${playerId}`
  )
}

export function usePlayerByStudentCode(studentCode: string) {
  return useApiQuery<ApiResponse<Player>>(
    ["player", "student-code", studentCode],
    `/players/student-code/${studentCode}`
  )
}

// Match hooks
export function useMatches() {
  return useApiQuery<ApiResponse<Match[]>>(["matches"], "/matches")
}

export function useMatchesByGroup(groupId: number) {
  return useApiQuery<ApiResponse<Match[]>>(
    ["matches", "group", groupId.toString()],
    `/matches/group/${groupId}`
  )
}

export function useMatchesToday() {
  return useApiQuery<ApiResponse<Match[]>>(
    ["matches", "today"],
    "/matches/today"
  )
}

export function useMatch(matchId: number) {
  return useApiQuery<ApiResponse<Match>>(
    ["match", matchId.toString()],
    `/matches/${matchId}`
  )
}

// Card hooks
export function useCards() {
  return useApiQuery<ApiResponse<Card[]>>(["cards"], "/cards")
}

export function useCardsByMatch(matchId: number) {
  return useApiQuery<ApiResponse<Card[]>>(
    ["cards", "match", matchId.toString()],
    `/cards/match/${matchId}`
  )
}

export function useCardsByType(cardType: string) {
  return useApiQuery<ApiResponse<Card[]>>(
    ["cards", "type", cardType],
    `/cards/type/${cardType}`
  )
}

export function useCard(cardId: number) {
  return useApiQuery<ApiResponse<Card>>(
    ["card", cardId.toString()],
    `/cards/${cardId}`
  )
}

export function useCardsByPlayer(playerId: number) {
  return useApiQuery<ApiResponse<Card[]>>(
    ["cards", "player", playerId.toString()],
    `/cards/player/${playerId}`
  )
}

// Ranking hooks
export function useRankings() {
  return useApiQuery<ApiResponse<Ranking[]>>(["rankings"], "/rankings")
}

export function useRankingsByGroup(groupId: number) {
  return useApiQuery<ApiResponse<Ranking[]>>(
    ["rankings", "group", groupId.toString()],
    `/rankings/group/${groupId}`
  )
}

export function useRankingsByTeam(teamId: number) {
  return useApiQuery<ApiResponse<Ranking[]>>(
    ["rankings", "team", teamId.toString()],
    `/rankings/team/${teamId}`
  )
}

export function useRanking(rankingId: number) {
  return useApiQuery<ApiResponse<Ranking>>(
    ["ranking", rankingId.toString()],
    `/rankings/${rankingId}`
  )
}

export function useRankingStats() {
  return useApiQuery<ApiResponse<RankingStats>>(
    ["rankings", "stats"],
    "/rankings/stats"
  )
}

// Statistics hooks
export function useMatchStats() {
  return useApiQuery<ApiResponse<MatchStats>>(
    ["matches", "stats"],
    "/matches/stats"
  )
}

export function useGroupStats() {
  return useApiQuery<ApiResponse<GroupStats>>(
    ["groups", "stats"],
    "/groups/stats"
  )
}

export function usePlayerStats() {
  return useApiQuery<ApiResponse<PlayerStats>>(
    ["players", "stats"],
    "/players/stats"
  )
}

export function useTeamStats() {
  return useApiQuery<ApiResponse<TeamStats>>(
    ["teams", "stats"],
    "/teams-tournament/stats"
  )
}


// Mutation hooks
export function useCreateGroup() {
  return useApiMutation<ApiResponse<Group>, { name: string; description?: string }>(
    "/groups",
    "POST",
    {
      invalidateQueries: [["groups"]],
      successMessage: "Tạo bảng thành công!",
      errorMessage: "Có lỗi khi tạo bảng",
    }
  )
}

export function useUpdateGroup() {
  return useApiMutation<any, { id: string; name: string; description?: string }>(
    "/groups",
    "PUT",
    {
      invalidateQueries: [["groups"]],
      successMessage: "Cập nhật bảng thành công!",
      errorMessage: "Có lỗi khi cập nhật bảng",
    }
  )
}

export function useDeleteGroup() {
  return useApiMutation<ApiResponse<Group>, { id: number }>(
    "/groups",
    "DELETE",
    {
      invalidateQueries: [["groups"]],
      successMessage: "Xóa bảng thành công!",
      errorMessage: "Có lỗi khi xóa bảng",
    }
  )
}

export function useDeleteGroupById(groupId: number) {
  return useApiMutation<ApiResponse<Group>, void>(
    `/groups/${groupId}`,
    "DELETE",
    {
      invalidateQueries: [["groups"]],
      successMessage: "Xóa bảng thành công!",
      errorMessage: "Có lỗi khi xóa bảng",
    }
  )
}

export function useBulkDeleteGroups() {
  return useApiMutation<ApiResponse<{ deleted_count: number }>, { ids: number[] }>(
    "/groups/bulk",
    "DELETE",
    {
      invalidateQueries: [["groups"]],
      successMessage: "Xóa các bảng đã chọn thành công!",
      errorMessage: "Có lỗi khi xóa các bảng",
    }
  )
}

// Team mutation hooks
export function useCreateTeam() {
  return useApiMutation<
    ApiResponse<Team>, 
    { group_id: number; name: string; type: string; description?: string; logo_url?: string }
  >(
    "/teams-tournament",
    "POST",
    {
      invalidateQueries: [["teams"], ["teams-with-players"]],
      successMessage: "Tạo đội bóng thành công!",
      errorMessage: "Có lỗi khi tạo đội bóng",
    }
  )
}

export function useUpdateTeam() {
  return useApiMutation<
    ApiResponse<Team>, 
    { id: number; group_id: number; name: string; type: string; description?: string; logo_url?: string }
  >(
    "/teams-tournament",
    "PUT",
    {
      invalidateQueries: [["teams"], ["teams-with-players"]],
      successMessage: "Cập nhật đội bóng thành công!",
      errorMessage: "Có lỗi khi cập nhật đội bóng",
    }
  )
}

export function useDeleteTeam() {
  return useApiMutation<ApiResponse<Team>, { id: number }>(
    "/teams-tournament",
    "DELETE",
    {
      invalidateQueries: [["teams"], ["teams-with-players"]],
      successMessage: "Xóa đội bóng thành công!",
      errorMessage: "Có lỗi khi xóa đội bóng",
    }
  )
}

export function useDeleteTeamById(teamId: number) {
  return useApiMutation<ApiResponse<Team>, void>(
    `/teams-tournament/${teamId}`,
    "DELETE",
    {
      invalidateQueries: [["teams"], ["teams-with-players"]],
      successMessage: "Xóa đội bóng thành công!",
      errorMessage: "Có lỗi khi xóa đội bóng",
    }
  )
}

// Player mutation hooks
export function useCreatePlayer() {
  return useApiMutation<
    ApiResponse<Player>, 
    { 
      team_id: number; 
      student_code: string; 
      name: string; 
      date_of_birth: string; 
      phone_number: string; 
      height: number; 
      weight: number; 
      position: string; 
      role: string; 
      goals?: number; 
      clean_sheets?: number; 
      yellow_cards?: number; 
      red_cards?: number; 
    }
  >(
    "/players",
    "POST",
    {
      invalidateQueries: [["players"], ["players-with-team"], ["players-with-cards"]],
      successMessage: "Tạo cầu thủ thành công!",
      errorMessage: "Có lỗi khi tạo cầu thủ",
    }
  )
}

export function useUpdatePlayer() {
  return useApiMutation<
    ApiResponse<Player>, 
    { 
      id: number;
      team_id: number; 
      student_code: string; 
      name: string; 
      date_of_birth: string; 
      phone_number: string; 
      height: number; 
      weight: number; 
      position: string; 
      role: string; 
      goals?: number; 
      clean_sheets?: number; 
      yellow_cards?: number; 
      red_cards?: number; 
    }
  >(
    "/players",
    "PUT",
    {
      invalidateQueries: [["players"], ["players-with-team"], ["players-with-cards"]],
      successMessage: "Cập nhật cầu thủ thành công!",
      errorMessage: "Có lỗi khi cập nhật cầu thủ",
    }
  )
}

export function useDeletePlayer() {
  return useApiMutation<ApiResponse<Player>, { id: number }>(
    "/players",
    "DELETE",
    {
      invalidateQueries: [["players"], ["players-with-team"], ["players-with-cards"]],
      successMessage: "Xóa cầu thủ thành công!",
      errorMessage: "Có lỗi khi xóa cầu thủ",
    }
  )
}

export function useDeletePlayerById(playerId: number) {
  return useApiMutation<ApiResponse<Player>, void>(
    `/players/${playerId}`,
    "DELETE",
    {
      invalidateQueries: [["players"], ["players-with-team"], ["players-with-cards"]],
      successMessage: "Xóa cầu thủ thành công!",
      errorMessage: "Có lỗi khi xóa cầu thủ",
    }
  )
}

// Match mutation hooks
export function useCreateMatch() {
  return useApiMutation<
    ApiResponse<Match>, 
    { 
      group_id: number;
      team1_id: number;
      team2_id: number;
      stage: string;
      date: string;
      time: string;
      location: string;
      score1?: number;
      score2?: number;
      winner_id?: number;
      penalty1?: number;
      penalty2?: number;
      status: string;
    }
  >(
    "/matches",
    "POST",
    {
      invalidateQueries: [["matches"], ["matches-today"]],
      successMessage: "Tạo trận đấu thành công!",
      errorMessage: "Có lỗi khi tạo trận đấu",
    }
  )
}

export function useUpdateMatch() {
  return useApiMutation<
    ApiResponse<Match>, 
    { 
      id: number;
      group_id: number;
      team1_id: number;
      team2_id: number;
      stage: string;
      date: string;
      time: string;
      location: string;
      score1?: number;
      score2?: number;
      winner_id?: number;
      penalty1?: number;
      penalty2?: number;
      status: string;
    }
  >(
    "/matches",
    "PUT",
    {
      invalidateQueries: [["matches"], ["matches-today"]],
      successMessage: "Cập nhật trận đấu thành công!",
      errorMessage: "Có lỗi khi cập nhật trận đấu",
    }
  )
}

export function useDeleteMatch() {
  return useApiMutation<ApiResponse<Match>, { id: number }>(
    "/matches",
    "DELETE",
    {
      invalidateQueries: [["matches"], ["matches-today"]],
      successMessage: "Xóa trận đấu thành công!",
      errorMessage: "Có lỗi khi xóa trận đấu",
    }
  )
}

export function useDeleteMatchById(matchId: number) {
  return useApiMutation<ApiResponse<Match>, void>(
    `/matches/${matchId}`,
    "DELETE",
    {
      invalidateQueries: [["matches"], ["matches-today"]],
      successMessage: "Xóa trận đấu thành công!",
      errorMessage: "Có lỗi khi xóa trận đấu",
    }
  )
}

// Card mutation hooks
export function useCreateCard() {
  return useApiMutation<
    ApiResponse<Card>, 
    { 
      match_id: number;
      player_id: number;
      type: string;
      time: number;
    }
  >(
    "/cards",
    "POST",
    {
      invalidateQueries: [["cards"]],
      successMessage: "Tạo thẻ phạt thành công!",
      errorMessage: "Có lỗi khi tạo thẻ phạt",
    }
  )
}

export function useUpdateCard() {
  return useApiMutation<
    ApiResponse<Card>, 
    { 
      id: number;
      match_id: number;
      player_id: number;
      type: string;
      time: number;
    }
  >(
    "/cards",
    "PUT",
    {
      invalidateQueries: [["cards"]],
      successMessage: "Cập nhật thẻ phạt thành công!",
      errorMessage: "Có lỗi khi cập nhật thẻ phạt",
    }
  )
}

export function useDeleteCard() {
  return useApiMutation<ApiResponse<Card>, { id: number }>(
    "/cards",
    "DELETE",
    {
      invalidateQueries: [["cards"]],
      successMessage: "Xóa thẻ phạt thành công!",
      errorMessage: "Có lỗi khi xóa thẻ phạt",
    }
  )
}

export function useDeleteCardById(cardId: number) {
  return useApiMutation<ApiResponse<Card>, void>(
    `/cards/${cardId}`,
    "DELETE",
    {
      invalidateQueries: [["cards"]],
      successMessage: "Xóa thẻ phạt thành công!",
      errorMessage: "Có lỗi khi xóa thẻ phạt",
    }
  )
}

// Ranking mutation hooks
export function useCreateRanking() {
  return useApiMutation<
    ApiResponse<Ranking>, 
    { 
      group_id: number;
      team_id: number;
      points?: number;
      goals_for?: number;
      goals_against?: number;
      goal_difference?: number;
      matches_played?: number;
    }
  >(
    "/rankings",
    "POST",
    {
      invalidateQueries: [["rankings"], ["rankings-stats"]],
      successMessage: "Tạo bảng xếp hạng thành công!",
      errorMessage: "Có lỗi khi tạo bảng xếp hạng",
    }
  )
}

export function useUpdateRanking() {
  return useApiMutation<
    ApiResponse<Ranking>, 
    { 
      id: number;
      group_id: number;
      team_id: number;
      points: number;
      goals_for: number;
      goals_against: number;
      goal_difference: number;
      matches_played: number;
    }
  >(
    "/rankings",
    "PUT",
    {
      invalidateQueries: [["rankings"], ["rankings-stats"]],
      successMessage: "Cập nhật bảng xếp hạng thành công!",
      errorMessage: "Có lỗi khi cập nhật bảng xếp hạng",
    }
  )
}

export function useDeleteRanking() {
  return useApiMutation<ApiResponse<Ranking>, { id: number }>(
    "/rankings",
    "DELETE",
    {
      invalidateQueries: [["rankings"], ["rankings-stats"]],
      successMessage: "Xóa bảng xếp hạng thành công!",
      errorMessage: "Có lỗi khi xóa bảng xếp hạng",
    }
  )
}

export function useDeleteRankingById(rankingId: number) {
  return useApiMutation<ApiResponse<Ranking>, void>(
    `/rankings/${rankingId}`,
    "DELETE",
    {
      invalidateQueries: [["rankings"], ["rankings-stats"]],
      successMessage: "Xóa bảng xếp hạng thành công!",
      errorMessage: "Có lỗi khi xóa bảng xếp hạng",
    }
  )
}
