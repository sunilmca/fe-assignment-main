import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import ClaimList from "./ClaimList";
import { MemoryRouter } from "react-router-dom";

const mockClaims = [
  {
    id: 1,
    number: "CL-001",
    incidentDate: "2023-12-01",
    createdAt: "2023-12-02",
    amount: "100.00",
    holder: "TEST1",
    policyNumber: "TL-12345",
    insuredName: "Laptop",
    description: "Screen broken",
    processingFee: "20.00",
    status: "Submitted",
  },
  {
    id: 2,
    number: "CL-002",
    incidentDate: "2024-01-10",
    createdAt: "2024-01-11",
    amount: "50.00",
    holder: "TEST2",
    policyNumber: "TL-54321",
    insuredName: "Phone",
    description: "Lost in travel",
    processingFee: "15.00",
    status: "Approved",
  },
];

describe("ClaimList Component", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockClaims),
      })
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function renderWithRoute(path = "/") {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <ClaimList />
      </MemoryRouter>
    );
  }

  test("renders fetched claims in table", async () => {
    renderWithRoute();

    expect(await screen.findByText("CL-001")).toBeInTheDocument();
    expect(screen.getByText("Laptop")).toBeInTheDocument();
    expect(screen.getByText("120.00")).toBeInTheDocument();
  });

  test("filters by Approved status", async () => {
    renderWithRoute();

    await screen.findByText("TEST1");

    fireEvent.change(screen.getByLabelText(/Status/i), {
      target: { value: "Approved" },
    });

    await waitFor(() => {
      expect(screen.getByText("TEST2")).toBeInTheDocument();
      expect(screen.queryByText("TEST1")).not.toBeInTheDocument();
    });
  });

  test("sorts claims by amount descending", async () => {
    renderWithRoute();
    await screen.findByText("TEST1");

    fireEvent.change(screen.getByLabelText(/Sort by/i), {
      target: { value: "amount-desc" }, 
    });

    const rows = screen.getAllByRole("row");
    expect(rows[1]).toHaveTextContent("CL-001"); 
  });
});
