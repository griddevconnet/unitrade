import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, ListGroup, Image, Dropdown } from 'react-bootstrap';
import { FaUser, FaLock, FaBell, FaMoon, FaSun, FaChevronRight, FaCheck, FaTimes, FaLanguage, FaMapMarkerAlt, FaEnvelope, FaPhone, FaClock, FaTag, FaShieldAlt, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/layout/Layout';
import '../components/layout/Settings.css';

const getSectionTitle = (section) => {
  switch(section) {
    case 'account': return 'Account Information';
    case 'security': return 'Security Settings';
    case 'notifications': return 'Notifications';
    case 'appearance': return 'Appearance';
    default: return 'Settings';
  }
};

const Settings = () => {
  const { currentUser, updateProfile, updatePassword, deleteAccount } = useAuth();
  const { settings, toggleDarkMode, toggleNotification } = useSettings();
  const [activeSection, setActiveSection] = useState('account');
  
  // Account Info State
  const [displayName, setDisplayName] = useState(currentUser?.displayName || currentUser?.firstName || '');
  const [phone, setPhone] = useState(currentUser?.phoneNumber || '');
  const [language, setLanguage] = useState('English');
  const [timezone, setTimezone] = useState('UTC');
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountSuccess, setAccountSuccess] = useState('');
  const [accountError, setAccountError] = useState('');

  // Security State
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Notifications State
  const [notifMessages, setNotifMessages] = useState(() => JSON.parse(localStorage.getItem('notifMessages') || 'true'));
  const [notifOrders, setNotifOrders] = useState(() => JSON.parse(localStorage.getItem('notifOrders') || 'true'));
  const [notifPromotions, setNotifPromotions] = useState(() => JSON.parse(localStorage.getItem('notifPromotions') || 'true'));
  const [notifUpdates, setNotifUpdates] = useState(() => JSON.parse(localStorage.getItem('notifUpdates') || 'true'));

  // Appearance State
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [theme, setTheme] = useState('default');
  const [fontSize, setFontSize] = useState('medium');

  // Handlers
  const handleAccountSave = async (e) => {
    e.preventDefault();
    setAccountLoading(true);
    setAccountSuccess('');
    setAccountError('');
    try {
      await new Promise(r => setTimeout(r, 800));
      setAccountSuccess('Profile updated!');
    } catch (err) {
      setAccountError('Failed to update profile.');
    } finally {
      setAccountLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSecurityLoading(true);
    setSecuritySuccess('');
    setSecurityError('');
    if (newPass !== confirmPass) {
      setSecurityError('Passwords do not match.');
      setSecurityLoading(false);
      return;
    }
    try {
      await new Promise(r => setTimeout(r, 800));
      setSecuritySuccess('Password changed!');
    } catch (err) {
      setSecurityError('Failed to change password.');
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action is irreversible.')) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await new Promise(r => setTimeout(r, 1000));
    } catch (err) {
      setDeleteError('Failed to delete account.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleNotifChange = (type, value) => {
    if (type === 'messages') {
      setNotifMessages(value);
      localStorage.setItem('notifMessages', JSON.stringify(value));
    } else if (type === 'orders') {
      setNotifOrders(value);
      localStorage.setItem('notifOrders', JSON.stringify(value));
    } else if (type === 'promotions') {
      setNotifPromotions(value);
      localStorage.setItem('notifPromotions', JSON.stringify(value));
    } else if (type === 'updates') {
      setNotifUpdates(value);
      localStorage.setItem('notifUpdates', JSON.stringify(value));
    }
  };

  const handleDarkMode = (value) => {
    setDarkMode(value);
    localStorage.setItem('darkMode', value);
    document.body.classList.toggle('dark-mode', value);
  };

  const handleThemeChange = (value) => {
    setTheme(value);
    localStorage.setItem('theme', value);
  };

  const handleFontSizeChange = (value) => {
    setFontSize(value);
    localStorage.setItem('fontSize', value);
    document.body.classList.toggle('small-font', value === 'small');
    document.body.classList.toggle('large-font', value === 'large');
  };

  useEffect(() => {
    if (settings.appearance.darkMode) {
      document.body.classList.add('dark-mode-transition');
    } else {
      document.body.classList.remove('dark-mode-transition');
    }
  }, [settings.appearance.darkMode]);

  return (
    <Layout>
      <Container fluid className="p-0 settings-container">
        <Row>
          <Col md={3} className="bg-light border-end">
            <div className="p-4">
              <div className="d-flex align-items-center mb-4">
                <Image 
                  src={currentUser?.photoURL || 'https://ui-avatars.com/api/?name=' + (currentUser?.displayName || 'User')}
                  roundedCircle 
                  style={{ width: '60px', height: '60px' }}
                  className="me-3"
                />
                <div>
                  <h5 className="mb-1">{currentUser?.displayName || 'User'}</h5>
                  <p className="text-muted mb-0">{currentUser?.email}</p>
                </div>
              </div>
              
              <ListGroup className="border-0 rounded-0">
                <ListGroup.Item 
                  action 
                  active={activeSection === 'account'}
                  onClick={() => setActiveSection('account')}
                  className="border-0"
                >
                  <FaUser className="me-2" />
                  Account
                  <Badge bg="secondary" className="ms-auto">Personal Info</Badge>
                </ListGroup.Item>
                <ListGroup.Item 
                  action 
                  active={activeSection === 'security'}
                  onClick={() => setActiveSection('security')}
                  className="border-0"
                >
                  <FaLock className="me-2" />
                  Security
                  <Badge bg="warning" className="ms-auto">Password & Privacy</Badge>
                </ListGroup.Item>
                <ListGroup.Item 
                  action 
                  active={activeSection === 'notifications'}
                  onClick={() => setActiveSection('notifications')}
                  className="border-0"
                >
                  <FaBell className="me-2" />
                  Notifications
                  <Badge bg="info" className="ms-auto">Alerts & Updates</Badge>
                </ListGroup.Item>
                <ListGroup.Item 
                  action 
                  active={activeSection === 'appearance'}
                  onClick={() => setActiveSection('appearance')}
                  className="border-0"
                >
                  <FaMoon className="me-2" />
                  Appearance
                  <Badge bg="primary" className="ms-auto">Visual Settings</Badge>
                </ListGroup.Item>
              </ListGroup>
            </div>
          </Col>

          <Col md={9}>
            <div className="p-4">
              <h3 className="mb-4">{getSectionTitle(activeSection)}</h3>
              <Row>
                <Col md={8}>
                  {/* Account Info */}
                  <Card className="mb-4">
                    <Card.Body>
                      <h5 className="mb-3">Account Information</h5>
                      <Form onSubmit={handleAccountSave}>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Display Name</Form.Label>
                              <Form.Control
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                placeholder="Enter display name"
                                isInvalid={!!accountError}
                              />
                              <Form.Text className="text-muted">
                                This name will be shown to other users
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Phone Number</Form.Label>
                              <Form.Control
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Enter phone number"
                                isInvalid={!!accountError}
                              />
                              <Form.Text className="text-muted">
                                Optional - for order confirmations
                              </Form.Text>
                            </Form.Group>
                          </Col>
                        </Row>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Language</Form.Label>
                              <Dropdown>
                                <Dropdown.Toggle variant="outline-secondary" className="w-100">
                                  {language}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item onClick={() => setLanguage('English')}>English</Dropdown.Item>
                                  <Dropdown.Item onClick={() => setLanguage('Spanish')}>Español</Dropdown.Item>
                                  <Dropdown.Item onClick={() => setLanguage('French')}>Français</Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Timezone</Form.Label>
                              <Dropdown>
                                <Dropdown.Toggle variant="outline-secondary" className="w-100">
                                  {timezone}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item onClick={() => setTimezone('UTC')}>UTC</Dropdown.Item>
                                  <Dropdown.Item onClick={() => setTimezone('EST')}>EST</Dropdown.Item>
                                  <Dropdown.Item onClick={() => setTimezone('PST')}>PST</Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                            </Form.Group>
                          </Col>
                        </Row>
                        <Button variant="primary" type="submit" disabled={accountLoading}>
                          {accountLoading ? (
                            <>
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                              />
                              Saving...
                            </>
                          ) : (
                            'Save Changes'
                          )}
                        </Button>
                        {accountSuccess && (
                          <Alert variant="success" className="mt-3">
                            <FaCheck className="me-2" />
                            {accountSuccess}
                          </Alert>
                        )}
                        {accountError && (
                          <Alert variant="danger" className="mt-3">
                            <FaExclamationTriangle className="me-2" />
                            {accountError}
                          </Alert>
                        )}
                      </Form>
                    </Card.Body>
                  </Card>

                  {/* Security Settings */}
                  <Card className="mb-4">
                    <Card.Body>
                      <h5 className="mb-3">Security</h5>
                      <Form onSubmit={handlePasswordChange}>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Current Password</Form.Label>
                              <Form.Control
                                type="password"
                                value={currentPass}
                                onChange={(e) => setCurrentPass(e.target.value)}
                                isInvalid={!!securityError}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>New Password</Form.Label>
                              <Form.Control
                                type="password"
                                value={newPass}
                                onChange={(e) => setNewPass(e.target.value)}
                                isInvalid={!!securityError}
                              />
                              <Form.Text className="text-muted">
                                Must be 8 characters or longer
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Confirm New Password</Form.Label>
                              <Form.Control
                                type="password"
                                value={confirmPass}
                                onChange={(e) => setConfirmPass(e.target.value)}
                                isInvalid={!!securityError}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        <Button variant="danger" type="submit" disabled={securityLoading}>
                          {securityLoading ? (
                            <>
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                              />
                              Changing...
                            </>
                          ) : (
                            'Change Password'
                          )}
                        </Button>
                        {securitySuccess && (
                          <Alert variant="success" className="mt-3">
                            <FaCheck className="me-2" />
                            {securitySuccess}
                          </Alert>
                        )}
                        {securityError && (
                          <Alert variant="danger" className="mt-3">
                            <FaExclamationTriangle className="me-2" />
                            {securityError}
                          </Alert>
                        )}
                      </Form>
                    </Card.Body>
                  </Card>

                  {/* Delete Account */}
                  <Card className="mb-4">
                    <Card.Body>
                      <h5 className="mb-3">Delete Account</h5>
                      <Alert variant="warning">
                        <FaExclamationTriangle className="me-2" />
                        Deleting your account is permanent and cannot be undone.
                      </Alert>
                      <Button
                        variant="danger"
                        onClick={handleDeleteAccount}
                        disabled={deleteLoading}
                        className="mt-3"
                      >
                        {deleteLoading ? (
                          <>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              aria-hidden="true"
                              className="me-2"
                            />
                            Deleting...
                          </>
                        ) : (
                          'Delete Account'
                        )}
                      </Button>
                      {deleteError && (
                        <Alert variant="danger" className="mt-3">
                          <FaExclamationTriangle className="me-2" />
                          {deleteError}
                        </Alert>
                      )}
                    </Card.Body>
                  </Card>

                  {/* Notifications */}
                  <Card className="mb-4">
                    <Card.Body>
                      <h5 className="mb-3">Notifications</h5>
                      <Form>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Check
                                type="switch"
                                id="notif-messages"
                                label="Messages"
                                checked={notifMessages}
                                onChange={(e) => handleNotifChange('messages', e.target.checked)}
                              />
                              <Form.Text className="text-muted">
                                Get notified about new messages
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Check
                                type="switch"
                                id="notif-orders"
                                label="Order Updates"
                                checked={notifOrders}
                                onChange={(e) => handleNotifChange('orders', e.target.checked)}
                              />
                              <Form.Text className="text-muted">
                                Get notified about order status changes
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Check
                                type="switch"
                                id="notif-promotions"
                                label="Promotions"
                                checked={notifPromotions}
                                onChange={(e) => handleNotifChange('promotions', e.target.checked)}
                              />
                              <Form.Text className="text-muted">
                                Get notified about special offers
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Check
                                type="switch"
                                id="notif-updates"
                                label="App Updates"
                                checked={notifUpdates}
                                onChange={(e) => handleNotifChange('updates', e.target.checked)}
                              />
                              <Form.Text className="text-muted">
                                Get notified about new features and updates
                              </Form.Text>
                            </Form.Group>
                          </Col>
                        </Row>
                      </Form>
                    </Card.Body>
                  </Card>

                  {/* Appearance */}
                  <Card className="mb-4">
                    <Card.Body>
                      <h5 className="mb-3">Appearance</h5>
                      <Form>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Check
                                type="switch"
                                id="dark-mode"
                                label="Dark Mode"
                                checked={darkMode}
                                onChange={(e) => handleDarkMode(e.target.checked)}
                              />
                              <Form.Text className="text-muted">
                                Switch between light and dark themes
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Theme</Form.Label>
                              <Dropdown>
                                <Dropdown.Toggle variant="outline-secondary" className="w-100">
                                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item onClick={() => handleThemeChange('default')}>Default</Dropdown.Item>
                                  <Dropdown.Item onClick={() => handleThemeChange('modern')}>Modern</Dropdown.Item>
                                  <Dropdown.Item onClick={() => handleThemeChange('classic')}>Classic</Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                              <Form.Text className="text-muted">
                                Choose your preferred theme style
                              </Form.Text>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Font Size</Form.Label>
                              <Dropdown>
                                <Dropdown.Toggle variant="outline-secondary" className="w-100">
                                  {fontSize.charAt(0).toUpperCase() + fontSize.slice(1)}
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item onClick={() => handleFontSizeChange('small')}>Small</Dropdown.Item>
                                  <Dropdown.Item onClick={() => handleFontSizeChange('medium')}>Medium</Dropdown.Item>
                                  <Dropdown.Item onClick={() => handleFontSizeChange('large')}>Large</Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                              <Form.Text className="text-muted">
                                Adjust text size for better readability
                              </Form.Text>
                            </Form.Group>
                          </Col>
                        </Row>
                      </Form>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </Layout>
  );
};

export default Settings;
