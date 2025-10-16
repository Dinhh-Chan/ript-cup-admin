import { render } from "@testing-library/react"
import DashboardPage from "@/app/page"

describe("DashboardPage", () => {
  it("renders without crashing", () => {
    render(<DashboardPage />)
  })
})


