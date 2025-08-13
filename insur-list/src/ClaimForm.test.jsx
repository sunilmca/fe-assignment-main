import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ClaimForm from "./ClaimForm";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";

jest.mock("react-toastify", () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

describe("ClaimForm", () => {
  beforeEach(() => {
    jest.clearAllMocks(); 
  });

  test("renders all input fields", () => {
    render(
      <MemoryRouter>
        <ClaimForm />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText("Enter policy number")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Auto-filled or type manually")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g., Car, Laptop")).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText("0.00")).toHaveLength(2);
    expect(screen.getByPlaceholderText("Provide a brief description of the incident")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit claim/i })).toBeInTheDocument();
  });

  test("shows error if incident date is missing or invalid", async () => {
    render(
      <MemoryRouter>
        <ClaimForm />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("Enter policy number"), {
      target: { value: "POL12345" },
    });

    fireEvent.change(screen.getByPlaceholderText("Auto-filled or type manually"), {
      target: { value: "John Doe" },
    });

    fireEvent.change(screen.getByPlaceholderText("e.g., Car, Laptop"), {
      target: { value: "Car" },
    });

    fireEvent.change(screen.getAllByPlaceholderText("0.00")[0], {
      target: { value: "10000" },
    });

    fireEvent.change(screen.getAllByPlaceholderText("0.00")[1], {
      target: { value: "200" },
    });

    fireEvent.change(screen.getByPlaceholderText("Provide a brief description of the incident"), {
      target: { value: "Accident on highway" },
    });

    fireEvent.click(screen.getByRole("button", { name: /submit claim/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Incident date must be within the last 6 months and before today.")
      ).toBeInTheDocument();
    });
  });

});
