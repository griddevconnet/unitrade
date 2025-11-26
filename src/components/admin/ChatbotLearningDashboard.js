import React, { useState, useEffect } from 'react';
import { Card, Container, Row, Col, Table, Button, Alert, Badge } from 'react-bootstrap';
import learningSystem, { getLearningStats, getMostAskedUnansweredQuestions } from '../chatbot/learningSystem';

const ChatbotLearningDashboard = () => {
  const [stats, setStats] = useState({});
  const [unansweredQuestions, setUnansweredQuestions] = useState([]);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLearningData();
  }, []);

  const loadLearningData = () => {
    setLoading(true);
    try {
      const learningStats = getLearningStats();
      const mostAsked = getMostAskedUnansweredQuestions(20);
      const recent = learningSystem.getRecentUnansweredQuestions(10);
      
      setStats(learningStats);
      setUnansweredQuestions(mostAsked);
      setRecentQuestions(recent);
    } catch (error) {
      console.error('Error loading learning data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportLearningData = () => {
    try {
      const data = learningSystem.exportLearningData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `unitrade-chatbot-learning-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting learning data:', error);
    }
  };

  const clearLearningData = () => {
    if (window.confirm('Are you sure you want to clear all learning data? This action cannot be undone.')) {
      learningSystem.clearLearningData();
      loadLearningData();
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>🤖 Chatbot Learning Dashboard</h2>
        <div>
          <Button variant="outline-primary" onClick={loadLearningData} className="me-2">
            🔄 Refresh
          </Button>
          <Button variant="success" onClick={exportLearningData} className="me-2">
            📥 Export Data
          </Button>
          <Button variant="danger" onClick={clearLearningData}>
            🗑️ Clear Data
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-primary">{stats.totalQuestionsAsked || 0}</h3>
              <p className="mb-0">Total Questions Asked</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-info">{stats.totalUniqueQuestions || 0}</h3>
              <p className="mb-0">Unique Questions</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-warning">{stats.unansweredQuestions || 0}</h3>
              <p className="mb-0">Unanswered Questions</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-success">{stats.answerRate || 0}%</h3>
              <p className="mb-0">Answer Rate</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Answer Rate Alert */}
      {stats.answerRate < 80 && (
        <Alert variant="warning" className="mb-4">
          <Alert.Heading>⚠️ Low Answer Rate Detected</Alert.Heading>
          <p>
            The chatbot's answer rate is {stats.answerRate}%. Consider reviewing the most frequently 
            unanswered questions below and adding them to the knowledge base.
          </p>
        </Alert>
      )}

      <Row>
        {/* Most Frequently Unanswered Questions */}
        <Col lg={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">📊 Most Frequently Unanswered Questions</h5>
            </Card.Header>
            <Card.Body>
              {unansweredQuestions.length === 0 ? (
                <p className="text-muted text-center py-4">
                  🎉 Great! No frequently unanswered questions found.
                </p>
              ) : (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Question</th>
                      <th>Frequency</th>
                      <th>First Asked</th>
                      <th>Last Asked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unansweredQuestions.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>
                          <strong>{item.question}</strong>
                          {item.frequency >= 5 && (
                            <Badge bg="danger" className="ms-2">High Priority</Badge>
                          )}
                        </td>
                        <td>
                          <Badge bg="warning">{item.frequency}x</Badge>
                        </td>
                        <td className="text-muted small">
                          {formatDate(item.firstAsked)}
                        </td>
                        <td className="text-muted small">
                          {formatDate(item.lastAsked)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Unanswered Questions */}
        <Col lg={4}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">🕒 Recent Unanswered Questions</h5>
            </Card.Header>
            <Card.Body>
              {recentQuestions.length === 0 ? (
                <p className="text-muted text-center py-4">
                  No recent unanswered questions.
                </p>
              ) : (
                <div>
                  {recentQuestions.map((item, index) => (
                    <div key={item.id || index} className="mb-3 p-2 border rounded">
                      <div className="fw-bold">{item.question}</div>
                      <small className="text-muted">
                        {formatDate(item.lastAsked)} • Asked {item.frequency}x
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Instructions */}
      <Card className="mt-4">
        <Card.Header>
          <h5 className="mb-0">📚 How to Improve the Chatbot</h5>
        </Card.Header>
        <Card.Body>
          <ol>
            <li>
              <strong>Review High-Frequency Questions:</strong> Focus on questions asked 5+ times
            </li>
            <li>
              <strong>Add to Knowledge Base:</strong> Update the knowledgeBase.js file with new Q&A pairs
            </li>
            <li>
              <strong>Test Variations:</strong> Include different ways users might ask the same question
            </li>
            <li>
              <strong>Monitor Regularly:</strong> Check this dashboard weekly to identify trends
            </li>
            <li>
              <strong>Export Data:</strong> Use the export feature to analyze patterns offline
            </li>
          </ol>
          
          <Alert variant="info" className="mt-3">
            <strong>💡 Pro Tip:</strong> Questions with high frequency should be prioritized for addition 
            to the knowledge base. Consider the context and user intent when crafting responses.
          </Alert>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default ChatbotLearningDashboard;
