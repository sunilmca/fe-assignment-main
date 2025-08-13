import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Container,
  Form,
  Button,
  Row,
  Col,
  Alert,
  Toast,
  ToastContainer,
  Card,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function ClaimForm() {
  const [policyNumber, setPolicyNumber] = useState("");
  const [holderName, setHolderName] = useState("");
  const [insuredItem, setInsuredItem] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [description, setDescription] = useState("");
  const [processingFee, setProcessingFee] = useState("");
  const [error, setError] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [incidentDate, setIncidentDate] = useState(null);

  const navigate = useNavigate();

  const validateDate = (date) => {
    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);
    return date < now && date > sixMonthsAgo;
  };

  const handlePolicyChange = async (val) => {
    setPolicyNumber(val);
    if (val.length > 4) {
      try {
        const res = await axios.get(`http://localhost:8001/api/v1/policies?q=${val}`);
        const matched = res.data.find((p) => p.number === val);
        if (matched?.holder) {
          setHolderName(matched.holder);
        } else {
          setHolderName("");
        }
      } catch {
        setHolderName("");
      }
    } else {
      setHolderName("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateDate(incidentDate)) {
      setError("Incident date must be within the last 6 months and before today.");
      return;
    }

    const payload = {
      amount: parseFloat(claimAmount).toFixed(2),
      holder: holderName,
      policyNumber,
      insuredName: insuredItem,
      description,
      processingFee: parseFloat(processingFee).toFixed(2),
      incidentDate: incidentDate?.toISOString().split("T")[0],
    };

    try {
      await axios.post("http://localhost:8001/api/v1/claims", payload);
      setPolicyNumber("");
      setHolderName("");
      setInsuredItem("");
      setClaimAmount("");
      setDescription("");
      setIncidentDate("");
      setProcessingFee("");
      setError("");
      setShowToast(true);
    } catch (err) {
      setError("Failed to submit claim. Try again.");
    }
  };

  return (
    <Container className="mt-4">
      <Card className="p-3 shadow-sm border-0" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <h3 className="text-center mb-3">Submit a New Claim</h3>

        {error && (
          <Alert variant="danger" className="text-center">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Policy Number</Form.Label>
                <Form.Control
                  type="text"
                  value={policyNumber}
                  onChange={(e) => handlePolicyChange(e.target.value)}
                  required
                  placeholder="Enter policy number"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Holder Name</Form.Label>
                <Form.Control
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  required
                  placeholder="Auto-filled or type manually"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Insured Item</Form.Label>
            <Form.Control
              type="text"
              value={insuredItem}
              onChange={(e) => setInsuredItem(e.target.value)}
              required
              placeholder="e.g., Car, Laptop"
            />
          </Form.Group>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Claim Amount</Form.Label>
                <Form.Control
                  type="text"
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  required
                  placeholder="0.00"
                  pattern="^\d+(\.\d{1,2})?$"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Processing Fee</Form.Label>
                <Form.Control
                  type="text"
                  value={processingFee}
                  onChange={(e) => setProcessingFee(e.target.value)}
                  required
                  placeholder="0.00"
                  pattern="^\d+(\.\d{1,2})?$"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Incident Date</Form.Label>
            <DatePicker
              selected={incidentDate}
              onChange={(date) => setIncidentDate(date)}
              dateFormat="yyyy-MM-dd"
              maxDate={new Date()}
              minDate={new Date(new Date().setMonth(new Date().getMonth() - 6))}
              className="form-control"
              placeholderText="Select incident date"
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Provide a brief description of the incident"
            />
          </Form.Group>

          <div className="text-center">
            <Button type="submit" variant="primary" className="px-4">
              Submit Claim
            </Button>
          </div>
        </Form>
      </Card>

      <ToastContainer position="bottom-end" className="p-3">
        <Toast
          bg="success"
          onClose={() => setShowToast(false)}
          show={showToast}
          delay={2500}
          autohide
        >
          <Toast.Header closeButton={false}>
            <strong className="me-auto text-white">Success</strong>
          </Toast.Header>
          <Toast.Body className="text-white">
            ✅ Claim submitted successfully!
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}
