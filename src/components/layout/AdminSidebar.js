import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
    FaTachometerAlt, 
    FaUsers, 
    FaBoxOpen, 
    FaShoppingCart, 
    FaUserCheck, 
    FaUserShield,
    FaComments,
    FaChartLine,
    FaClipboardList,
    FaCog,
    FaHistory,
    FaExchangeAlt,
    FaClipboardCheck,
    FaBoxes,
    FaExclamationTriangle,
    FaEdit,
    FaTags
} from 'react-icons/fa';
import logo from '../../assets/logo.png'; // Assuming logo is here

const AdminSidebar = () => {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header">
        <img src={logo} alt="UniTrade Logo" className="logo-img" />
        <span className="logo-text">UniTrade</span>
      </div>
      <nav className="admin-nav">
        <ul className="admin-nav-list">
          <li>
            <NavLink to="/admin" end className="admin-nav-link">
              <FaTachometerAlt />
              <span>Dashboard</span>
            </NavLink>
          </li>
          {/* User Management */}
          <li className="nav-section">
            <span className="nav-section-title">User Management</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/users" className="admin-nav-link">
                  <FaUsers />
                  <span>All Users</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/verify-sellers" className="admin-nav-link">
                  <FaUserCheck />
                  <span>Verify Sellers</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/user-activity" className="admin-nav-link">
                  <FaHistory />
                  <span>User Activity Log</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Product Management */}
          <li className="nav-section">
            <span className="nav-section-title">Product Management</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/products" className="admin-nav-link">
                  <FaBoxOpen />
                  <span>All Products</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/products/pending" className="admin-nav-link">
                  <FaClipboardList />
                  <span>Pending Approval</span>
                  <span className="badge bg-warning ms-2">3</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/products/flagged" className="admin-nav-link">
                  <FaExclamationTriangle />
                  <span>Flagged Items</span>
                  <span className="badge bg-danger ms-2">2</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Orders & Transactions */}
          <li className="nav-section">
            <span className="nav-section-title">Orders & Transactions</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/orders" className="admin-nav-link">
                  <FaShoppingCart />
                  <span>All Orders</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/transactions" className="admin-nav-link">
                  <FaExchangeAlt />
                  <span>Transactions</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/awaiting-pickup" className="admin-nav-link">
                  <FaBoxes />
                  <span>Awaiting Pickup</span>
                  <span className="badge bg-info ms-2">5</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/delivery-status" className="admin-nav-link">
                  <FaClipboardCheck />
                  <span>Delivery Status</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Reports & Analytics */}
          <li className="nav-section">
            <span className="nav-section-title">Reports & Analytics</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/analytics/dashboard" className="admin-nav-link">
                  <FaChartLine />
                  <span>Analytics Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/analytics/sales" className="admin-nav-link">
                  <FaChartLine />
                  <span>Sales Reports</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/analytics/top-users" className="admin-nav-link">
                  <FaUsers />
                  <span>Top Buyers & Sellers</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/analytics/earnings" className="admin-nav-link">
                  <FaChartLine />
                  <span>Earnings Dashboard</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Settings */}
          <li className="nav-section">
            <span className="nav-section-title">Settings</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/settings/terms" className="admin-nav-link">
                  <FaClipboardList />
                  <span>Terms & Conditions</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/settings/admins" className="admin-nav-link">
                  <FaUserShield />
                  <span>Admin Accounts</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/settings/categories" className="admin-nav-link">
                  <FaTags />
                  <span>Product Categories</span>
                </NavLink>
              </li>
            </ul>
          </li>

          {/* Admin Tools */}
          <li className="nav-section">
            <span className="nav-section-title">Admin Tools</span>
            <ul className="nav-submenu">
              <li>
                <NavLink to="/admin/chat" className="admin-nav-link">
                  <FaComments />
                  <span>Live Chat Support</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/management" className="admin-nav-link">
                  <FaUserShield />
                  <span>Admin Management</span>
                </NavLink>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default AdminSidebar;