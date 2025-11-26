import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Accordion, Alert } from 'react-bootstrap';
import { FaQuestionCircle, FaComment, FaUser } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import './ProductQA.css';

const ProductQA = ({ productId }) => {
  const { currentUser } = useAuth();
  const [qna, setQna] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newQuestion, setNewQuestion] = useState('');

  useEffect(() => {
    const fetchQna = async () => {
      try {
        setLoading(true);
        // Q&A backend not implemented yet; start with empty list
        setQna([]);
      } catch (err) {
        setError('Failed to load questions and answers.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchQna();
  }, [productId]);

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;

    try {
      // Backend Q&A API not wired yet
      setError('Q&A feature is not available yet.');
    } catch (err) {
      setError('Failed to submit your question.');
      console.error(err);
    }
  };

  if (loading) {
    return <p>Loading Q&A...</p>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div className="product-qa-container">
      {currentUser && (
        <Card className="mb-4 ask-question-card">
          <Card.Body>
            <h5 className="mb-3">Ask a Question</h5>
            <Form onSubmit={handleAskQuestion}>
              <Form.Group className="mb-3">
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Have a question? Ask the seller..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  required
                />
              </Form.Group>
              <Button type="submit" variant="primary">Submit Question</Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      <Accordion defaultActiveKey="0" alwaysOpen>
        {qna.map((item, index) => (
          <Accordion.Item eventKey={index.toString()} key={item.id} className="mb-2">
            <Accordion.Header>
              <FaQuestionCircle className="me-2" /> {item.question}
            </Accordion.Header>
            <Accordion.Body>
              {item.answer ? (
                <div className="answer-container">
                  <p><FaComment className="me-2 text-success" /> {item.answer}</p>
                  <small className="text-muted">Answered by {item.answeredBy} on {new Date(item.answeredDate).toLocaleDateString()}</small>
                </div>
              ) : (
                <p className="text-muted">No answer yet.</p>
              )}
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>

      {qna.length === 0 && (
        <div className="text-center py-4">
          <p className="mb-0">No questions have been asked yet.</p>
          <small className="text-muted">Be the first to ask!</small>
        </div>
      )}
    </div>
  );
};

export default ProductQA;
