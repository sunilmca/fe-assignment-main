import { useState, useEffect } from "react";
import {
  Table,
  Form,
  Button,
  Container,
  Row,
  Col,
  Modal,
} from "react-bootstrap";
import { useLocation } from "react-router-dom";

export default function ClaimList() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [queryType, setQueryType] = useState("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sortKey, setSortKey] = useState("");

  const [firstIndex, setFirstIndex] = useState(0);
  const [finalIndex, setFinalIndex] = useState(10);

  const location = useLocation();
  const isAdmin = new URLSearchParams(location.search).get("admin") === "true";
  const [showModal, setShowModal] = useState(isAdmin);

  useEffect(() => {
    fetch("http://localhost:8001/api/v1/claims")
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setFilteredData(data);
      })
      .catch((err) => console.error("Fetch error:", err));
  }, []);

  useEffect(() => {
    filterData();
    setFirstIndex(0);
    setFinalIndex(10);
  }, [queryType, query, status, sortKey, data]);

  const filterData = () => {
    let filtered = [...data];

    if (queryType !== "all" && query) {
      filtered = filtered.filter((item) =>
        item[queryType].toLowerCase().includes(query.toLowerCase())
      );
    } else if (query) {
      filtered = filtered.filter(
        (item) =>
          item.number.toLowerCase().includes(query.toLowerCase()) ||
          item.holder.toLowerCase().includes(query.toLowerCase()) ||
          item.policyNumber.toLowerCase().includes(query.toLowerCase())
      );
    }

    if (status) {
      filtered = filtered.filter((item) => item.status === status);
    }

    if (sortKey) {
      filtered.sort((a, b) => {
        const getTotal = (x) =>
          parseFloat(x.amount) + parseFloat(x.processingFee);
        switch (sortKey) {
          case "createdAt-new":
            return new Date(b.createdAt) - new Date(a.createdAt);
          case "createdAt-old":
            return new Date(a.createdAt) - new Date(b.createdAt);
          case "claim-small":
            return parseFloat(a.amount) - parseFloat(b.amount);
          case "claim-large":
            return parseFloat(b.amount) - parseFloat(a.amount);
          case "fee-small":
            return parseFloat(a.processingFee) - parseFloat(b.processingFee);
          case "fee-large":
            return parseFloat(b.processingFee) - parseFloat(a.processingFee);
          case "total-small":
            return getTotal(a) - getTotal(b);
          case "total-large":
            return getTotal(b) - getTotal(a);
          default:
            return 0;
        }
      });
    }

    setFilteredData(filtered);
  };

  const handleNext = () => {
    setFirstIndex((prev) => prev + 10);
    setFinalIndex((prev) => prev + 10);
  };

  const handlePrev = () => {
    setFirstIndex((prev) => Math.max(prev - 10, 0));
    setFinalIndex((prev) => Math.max(prev - 10, 10));
  };

  const displayRows = (rows) => {
    return rows.slice(firstIndex, finalIndex).map((item, i) => {
      const total =
        (parseFloat(item.processingFee) || 0) + (parseFloat(item.amount) || 0);
      return (
        <tr key={item.id || i}>
          <td>{firstIndex + i + 1}</td>
          <td>{item.number}</td>
          <td>{item.incidentDate}</td>
          <td>{item.createdAt}</td>
          <td>{item.amount}</td>
          <td>{item.holder}</td>
          <td>{item.policyNumber}</td>
          <td>{item.insuredName}</td>
          <td>{item.description}</td>
          <td>{item.processingFee}</td>
          <td>
            <span
              className={`badge bg-${
                item.status === "Approved"
                  ? "success"
                  : item.status === "Rejected"
                  ? "danger"
                  : item.status === "Processed"
                  ? "info"
                  : item.status === "Completed"
                  ? "primary"
                  : "secondary"
              }`}
            >
              {item.status}
            </span>
          </td>
          <td>{total.toFixed(2)}</td>
        </tr>
      );
    });
  };

  return (
    <Container className="mt-4">
      <Modal show={showModal} centered onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Welcome Admin</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          This is the <strong>claim dashboard</strong> for managing user claims.
        </Modal.Body>
      </Modal>

      <div className="mb-4 border rounded p-3 shadow-sm bg-light">
        <Row className="g-3">
          <Col md={3}>
            <Form.Group controlId="queryType">
              <Form.Label>Search Field</Form.Label>
              <Form.Select
                value={queryType}
                onChange={(e) => setQueryType(e.target.value)}
              >
                <option value="all">All</option>
                <option value="number">Claim ID</option>
                <option value="holder">Holder Name</option>
                <option value="policyNumber">Policy Number</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="query">
              <Form.Label>Search</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter value..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="status">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Processed">Processed</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group controlId="sort">
              <Form.Label>Sort By</Form.Label>
              <Form.Select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                <option value="">None</option>
                <option value="createdAt-new">Newest Created</option>
                <option value="createdAt-old">Oldest Created</option>
                <option value="claim-small">Smallest Claim Amount</option>
                <option value="claim-large">Largest Claim Amount</option>
                <option value="fee-small">Smallest Processing Fee</option>
                <option value="fee-large">Largest Processing Fee</option>
                <option value="total-small">Smallest Total Amount</option>
                <option value="total-large">Largest Total Amount</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>

      <div className="table-responsive">
        <Table
          striped
          bordered
          hover
          className="table-sm"
          style={{ minWidth: "1200px" }}
        >
          <thead className="table-dark sticky-top">
            <tr>
              <th>#</th>
              <th>Claim ID</th>
              <th>Incident Date</th>
              <th>Created At</th>
              <th>Claim Amount</th>
              <th>Holder Name</th>
              <th>Policy Number</th>
              <th>Insured Item</th>
              <th>Description</th>
              <th>Processing Fee</th>
              <th>Status</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              displayRows(filteredData)
            ) : (
              <tr>
                <td colSpan="12" className="text-center text-muted py-3">
                  No results found.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <Row className="mt-3 mb-5">
        <Col>
          <Button
            onClick={handlePrev}
            disabled={firstIndex === 0}
            variant="outline-primary"
          >
            &larr; Previous
          </Button>
        </Col>
        <Col className="text-end">
          <Button
            onClick={handleNext}
            disabled={finalIndex >= filteredData.length}
            variant="outline-primary"
          >
            Next &rarr;
          </Button>
        </Col>
      </Row>
    </Container>
  );
}
