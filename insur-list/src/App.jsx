import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useNavigate,
  useLocation
} from "react-router-dom";
import ClaimList from "./ClaimList";
import ClaimForm from "./ClaimForm";
import { Button, Container, Row, Col } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

function NavigationButtons() {
  const navigate = useNavigate();
  const location = useLocation();

  const goToClaimList = () => {
    if (location.pathname === "/") {
      window.location.reload();
    } else {
      navigate("/");
    }
  };

  return (
    <Row className="my-4">
      <Col className="d-flex justify-content-center gap-3">
        <Button variant="primary" onClick={goToClaimList}>
          Claim List
        </Button>
        <Button variant="success" onClick={() => navigate("/claims")}>
          Create Claim
        </Button>
      </Col>
    </Row>
  );
}

function App() {
  return (
    <Router>
      <Container>
        <NavigationButtons />
        <Routes>
          <Route path="/" element={<ClaimList />} />
          <Route path="/claims" element={<ClaimForm />} />
        </Routes>
      </Container>
    </Router>
  );
}

export default App;
