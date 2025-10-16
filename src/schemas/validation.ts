import { z } from "zod"

// Group validation schemas
export const createGroupSchema = z.object({
  name: z.string().min(1, "Tên bảng là bắt buộc").max(50, "Tên bảng không được quá 50 ký tự"),
  description: z.string().optional(),
})

export const updateGroupSchema = z.object({
  id: z.string().min(1, "ID bảng là bắt buộc"),
  name: z.string().min(1, "Tên bảng là bắt buộc").max(50, "Tên bảng không được quá 50 ký tự"),
  description: z.string().optional(),
})

// Team validation schemas
export const createTeamSchema = z.object({
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  name: z.string().min(1, "Tên đội là bắt buộc").max(100, "Tên đội không được quá 100 ký tự"),
  type: z.enum(["class", "lecturer", "guest"], { required_error: "Loại đội là bắt buộc" }),
  description: z.string().optional(),
  logo_url: z.string().url("URL logo không hợp lệ").optional().or(z.literal("")),
})

export const updateTeamSchema = z.object({
  id: z.number().min(1, "ID đội là bắt buộc"),
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  name: z.string().min(1, "Tên đội là bắt buộc").max(100, "Tên đội không được quá 100 ký tự"),
  type: z.enum(["class", "lecturer", "guest"], { required_error: "Loại đội là bắt buộc" }),
  description: z.string().optional(),
  logo_url: z.string().url("URL logo không hợp lệ").optional().or(z.literal("")),
})

// Player validation schemas
export const createPlayerSchema = z.object({
  team_id: z.number().min(1, "Đội bóng là bắt buộc"),
  student_code: z.string().min(1, "Mã sinh viên là bắt buộc").max(20, "Mã sinh viên không được quá 20 ký tự"),
  name: z.string().min(1, "Tên cầu thủ là bắt buộc").max(100, "Tên cầu thủ không được quá 100 ký tự"),
  date_of_birth: z.string().min(1, "Ngày sinh là bắt buộc"),
  phone_number: z.string().min(1, "Số điện thoại là bắt buộc").max(15, "Số điện thoại không được quá 15 ký tự"),
  height: z.number().min(0, "Chiều cao phải >= 0").max(250, "Chiều cao không hợp lệ"),
  weight: z.number().min(0, "Cân nặng phải >= 0").max(200, "Cân nặng không hợp lệ"),
  position: z.enum(["starter", "substitute"], { required_error: "Vị trí là bắt buộc" }),
  role: z.string().min(1, "Vai trò là bắt buộc").max(50, "Vai trò không được quá 50 ký tự"),
  goals: z.number().min(0, "Số bàn thắng phải >= 0").optional(),
  clean_sheets: z.number().min(0, "Số trận giữ sạch lưới phải >= 0").optional(),
  yellow_cards: z.number().min(0, "Số thẻ vàng phải >= 0").optional(),
  red_cards: z.number().min(0, "Số thẻ đỏ phải >= 0").optional(),
})

export const updatePlayerSchema = z.object({
  id: z.number().min(1, "ID cầu thủ là bắt buộc"),
  team_id: z.number().min(1, "Đội bóng là bắt buộc"),
  student_code: z.string().min(1, "Mã sinh viên là bắt buộc").max(20, "Mã sinh viên không được quá 20 ký tự"),
  name: z.string().min(1, "Tên cầu thủ là bắt buộc").max(100, "Tên cầu thủ không được quá 100 ký tự"),
  date_of_birth: z.string().min(1, "Ngày sinh là bắt buộc"),
  phone_number: z.string().min(1, "Số điện thoại là bắt buộc").max(15, "Số điện thoại không được quá 15 ký tự"),
  height: z.number().min(0, "Chiều cao phải >= 0").max(250, "Chiều cao không hợp lệ"),
  weight: z.number().min(0, "Cân nặng phải >= 0").max(200, "Cân nặng không hợp lệ"),
  position: z.enum(["starter", "substitute"], { required_error: "Vị trí là bắt buộc" }),
  role: z.string().min(1, "Vai trò là bắt buộc").max(50, "Vai trò không được quá 50 ký tự"),
  goals: z.number().min(0, "Số bàn thắng phải >= 0").optional(),
  clean_sheets: z.number().min(0, "Số trận giữ sạch lưới phải >= 0").optional(),
  yellow_cards: z.number().min(0, "Số thẻ vàng phải >= 0").optional(),
  red_cards: z.number().min(0, "Số thẻ đỏ phải >= 0").optional(),
})

// Match validation schemas
export const createMatchSchema = z.object({
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  team1_id: z.number().min(1, "Đội 1 là bắt buộc"),
  team2_id: z.number().min(1, "Đội 2 là bắt buộc"),
  stage: z.string().min(1, "Giai đoạn là bắt buộc").max(50, "Giai đoạn không được quá 50 ký tự"),
  date: z.string().min(1, "Ngày thi đấu là bắt buộc"),
  time: z.string().min(1, "Giờ thi đấu là bắt buộc"),
  location: z.string().min(1, "Địa điểm là bắt buộc").max(100, "Địa điểm không được quá 100 ký tự"),
  score1: z.number().min(0, "Tỷ số đội 1 phải >= 0").optional(),
  score2: z.number().min(0, "Tỷ số đội 2 phải >= 0").optional(),
  winner_id: z.number().min(1, "ID đội thắng không hợp lệ").optional(),
  penalty1: z.number().min(0, "Penalty đội 1 phải >= 0").optional(),
  penalty2: z.number().min(0, "Penalty đội 2 phải >= 0").optional(),
  status: z.enum(["upcoming", "in_progress", "completed", "cancelled"], { required_error: "Trạng thái là bắt buộc" }),
})

export const updateMatchSchema = z.object({
  id: z.number().min(1, "ID trận đấu là bắt buộc"),
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  team1_id: z.number().min(1, "Đội 1 là bắt buộc"),
  team2_id: z.number().min(1, "Đội 2 là bắt buộc"),
  stage: z.string().min(1, "Giai đoạn là bắt buộc").max(50, "Giai đoạn không được quá 50 ký tự"),
  date: z.string().min(1, "Ngày thi đấu là bắt buộc"),
  time: z.string().min(1, "Giờ thi đấu là bắt buộc"),
  location: z.string().min(1, "Địa điểm là bắt buộc").max(100, "Địa điểm không được quá 100 ký tự"),
  score1: z.number().min(0, "Tỷ số đội 1 phải >= 0").optional(),
  score2: z.number().min(0, "Tỷ số đội 2 phải >= 0").optional(),
  winner_id: z.number().min(1, "ID đội thắng không hợp lệ").optional(),
  penalty1: z.number().min(0, "Penalty đội 1 phải >= 0").optional(),
  penalty2: z.number().min(0, "Penalty đội 2 phải >= 0").optional(),
  status: z.enum(["upcoming", "in_progress", "completed", "cancelled"], { required_error: "Trạng thái là bắt buộc" }),
})

// Card validation schemas
export const createCardSchema = z.object({
  match_id: z.number().min(1, "Trận đấu là bắt buộc"),
  player_id: z.number().min(1, "Cầu thủ là bắt buộc"),
  type: z.enum(["yellow", "red"], { required_error: "Loại thẻ là bắt buộc" }),
  time: z.number().min(0, "Phút thi đấu phải >= 0").max(120, "Phút thi đấu không hợp lệ"),
})

export type CreateCardInput = z.infer<typeof createCardSchema>

export const updateCardSchema = z.object({
  id: z.number().min(1, "ID thẻ phạt là bắt buộc"),
  match_id: z.number().min(1, "Trận đấu là bắt buộc"),
  player_id: z.number().min(1, "Cầu thủ là bắt buộc"),
  type: z.enum(["yellow", "red"], { required_error: "Loại thẻ là bắt buộc" }),
  time: z.number().min(0, "Phút thi đấu phải >= 0").max(120, "Phút thi đấu không hợp lệ"),
})

export type UpdateCardInput = z.infer<typeof updateCardSchema>

// Ranking validation schemas
export const createRankingSchema = z.object({
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  team_id: z.number().min(1, "Đội bóng là bắt buộc"),
  points: z.number().min(0, "Điểm số phải >= 0").default(0),
  goals_for: z.number().min(0, "Bàn thắng phải >= 0").default(0),
  goals_against: z.number().min(0, "Bàn thua phải >= 0").default(0),
  goal_difference: z.number().default(0),
  matches_played: z.number().min(0, "Số trận đã thi đấu phải >= 0").default(0),
})

export type CreateRankingInput = z.infer<typeof createRankingSchema>

export const updateRankingSchema = z.object({
  id: z.number().min(1, "ID bảng xếp hạng là bắt buộc"),
  group_id: z.number().min(1, "Bảng đấu là bắt buộc"),
  team_id: z.number().min(1, "Đội bóng là bắt buộc"),
  points: z.number().min(0, "Điểm số phải >= 0"),
  goals_for: z.number().min(0, "Bàn thắng phải >= 0"),
  goals_against: z.number().min(0, "Bàn thua phải >= 0"),
  goal_difference: z.number(),
  matches_played: z.number().min(0, "Số trận đã thi đấu phải >= 0"),
})

export type UpdateRankingInput = z.infer<typeof updateRankingSchema>

// Auth validation schemas
export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
})

export const registerSchema = z.object({
  name: z.string().min(1, "Tên là bắt buộc").max(100, "Tên không được quá 100 ký tự"),
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu xác nhận không khớp",
  path: ["confirmPassword"],
})

// Export types
export type CreateGroupInput = z.infer<typeof createGroupSchema>
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>
export type CreateTeamInput = z.infer<typeof createTeamSchema>
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>
export type CreatePlayerInput = z.infer<typeof createPlayerSchema>
export type UpdatePlayerInput = z.infer<typeof updatePlayerSchema>
export type CreateMatchInput = z.infer<typeof createMatchSchema>
export type UpdateMatchInput = z.infer<typeof updateMatchSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
