import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  Users,
  CreditCard,
  BarChart3,
  LogOut,
  UploadCloud,
  FileSpreadsheet,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle,
  XCircle,
  Plus
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:8000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Login and Sign Up states
  const [loginUsername, setLoginUsername] = useState('ap_exec');
  const [loginPassword, setLoginPassword] = useState('Password@123');
  const [loginError, setLoginError] = useState('');
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('AP_EX_ECUTIVE');
  const [regSuccess, setRegSuccess] = useState('');

  // Config axios default auth
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get(`${API_BASE}/auth/profile/`);
      setUser(res.data);
    } catch (err) {
      handleLogout();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setRegSuccess('');
    try {
      const res = await axios.post(`${API_BASE}/auth/login/`, {
        username: loginUsername,
        password: loginPassword,
      });
      localStorage.setItem('token', res.data.access);
      setToken(res.data.access);
    } catch (err) {
      setLoginError(err.response?.data?.detail || 'Invalid username or password');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoginError('');
    setRegSuccess('');
    try {
      await axios.post(`${API_BASE}/auth/register/`, {
        username: regUsername,
        email: regEmail,
        password: regPassword,
        role: regRole,
      });
      setRegSuccess('Account created successfully! Please sign in.');
      setIsSignUp(false);
      setLoginUsername(regUsername);
      setLoginPassword(regPassword);
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setLoginError(errorMsg);
      } else {
        setLoginError('Registration failed. Make sure username is unique.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
  };

  if (!token || !user) {
    if (isSignUp) {
      return (
        <div className="auth-container">
          <form className="auth-card" onSubmit={handleRegister}>
            <div className="auth-header">
              <h1>Create Workspace Account</h1>
              <p>Register a new role-based user</p>
            </div>
            {loginError && (
              <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
                {loginError}
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. employee1"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="employee@company.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Workspace Role</label>
              <select
                className="form-control"
                value={regRole}
                onChange={(e) => setRegRole(e.target.value)}
              >
                <option value="AP_EXECUTIVE">AP Executive</option>
                <option value="MANAGER">Manager</option>
                <option value="FINANCE_HEAD">Finance Head</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Create Account
            </button>
            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem' }}>
              <span style={{ color: '#64748b' }}>Already have an account? </span>
              <a onClick={() => { setIsSignUp(false); setLoginError(''); }} style={{ color: 'var(--primary)', fontWeight: '600', cursor: 'pointer' }}>
                Sign In
              </a>
            </div>
          </form>
        </div>
      );
    }

    return (
      <div className="auth-container">
        <form className="auth-card" onSubmit={handleLogin}>
          <div className="auth-header">
            <h1>AP Automation Portal</h1>
            <p>Sign in to manage invoices, approvals, & matching</p>
          </div>
          {regSuccess && (
            <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
              {regSuccess}
            </div>
          )}
          {loginError && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
              {loginError}
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              placeholder="Username"
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
              required
            />
            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
              Suggested: <a onClick={() => { setLoginUsername('ap_exec'); setLoginPassword('Password@123'); }} style={{ textDecoration: 'underline', cursor: 'pointer' }}>ap_exec</a> |{' '}
              <a onClick={() => { setLoginUsername('manager'); setLoginPassword('Password@123'); }} style={{ textDecoration: 'underline', cursor: 'pointer' }}>manager</a> |{' '}
              <a onClick={() => { setLoginUsername('finance'); setLoginPassword('Password@123'); }} style={{ textDecoration: 'underline', cursor: 'pointer' }}>finance</a> |{' '}
              <a onClick={() => { setLoginUsername('admin'); setLoginPassword('Password@123'); }} style={{ textDecoration: 'underline', cursor: 'pointer' }}>admin</a>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
            Login to Workspace
          </button>
          <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem' }}>
            <span style={{ color: '#64748b' }}>Need an account? </span>
            <a onClick={() => { setIsSignUp(true); setLoginError(''); setRegSuccess(''); }} style={{ color: 'var(--primary)', fontWeight: '600', cursor: 'pointer' }}>
              Sign Up
            </a>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-brand">
          <FileText size={24} />
          <span>Templegate AP</span>
        </div>
        <ul className="sidebar-menu">
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'invoices' ? 'active' : ''}`} onClick={() => setActiveTab('invoices')}>
              <FileText size={18} />
              <span>Invoices</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'invoice_1' ? 'active' : ''}`} onClick={() => setActiveTab('invoice_1')}>
              <FileText size={18} />
              <span>Invoice 1</span>
            </a>
          </li>
          {(user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN') && (
            <>
              <li className="sidebar-item">
                <a className={`sidebar-link ${activeTab === 'purchase_orders' ? 'active' : ''}`} onClick={() => setActiveTab('purchase_orders')}>
                  <FileSpreadsheet size={18} />
                  <span>Purchase Orders</span>
                </a>
              </li>
              <li className="sidebar-item">
                <a className={`sidebar-link ${activeTab === 'goods_receipts' ? 'active' : ''}`} onClick={() => setActiveTab('goods_receipts')}>
                  <CheckSquare size={18} />
                  <span>Goods Receipts</span>
                </a>
              </li>
            </>
          )}
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>
              <CheckSquare size={18} />
              <span>Approvals</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'vendors' ? 'active' : ''}`} onClick={() => setActiveTab('vendors')}>
              <Users size={18} />
              <span>Vendors</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'payments' ? 'active' : ''}`} onClick={() => setActiveTab('payments')}>
              <CreditCard size={18} />
              <span>Payments</span>
            </a>
          </li>
          <li className="sidebar-item">
            <a className={`sidebar-link ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>
              <BarChart3 size={18} />
              <span>Reports</span>
            </a>
          </li>
        </ul>
        <div className="sidebar-footer">
          <div className="user-info">
            <div style={{ fontWeight: '600' }}>{user.username}</div>
            <div className="user-role">{user.role?.replace('_', ' ')}</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ justifyContent: 'flex-start', color: '#ef4444', backgroundColor: 'transparent', border: 'none' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content">
        <div className="header">
          <h2 className="header-title" style={{ textTransform: 'capitalize' }}>
            {activeTab} Workspace
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="badge badge-info">{user.role?.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="content-body">
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'invoices' && <InvoicesTab user={user} />}
          {activeTab === 'invoice_1' && <Invoice1Tab user={user} />}
          {activeTab === 'purchase_orders' && (user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN') && <PurchaseOrdersTab user={user} />}
          {activeTab === 'goods_receipts' && (user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN') && <GoodsReceiptsTab user={user} />}
          {activeTab === 'approvals' && <ApprovalsTab user={user} />}
          {activeTab === 'vendors' && <VendorsTab user={user} />}
          {activeTab === 'payments' && <PaymentsTab />}
          {activeTab === 'reports' && <ReportsTab />}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// DASHBOARD TAB COMPONENT
// ----------------------------------------------------
function DashboardTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard/summary/`);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard telemetry...</div>;
  if (!stats) return <div>Failed to load dashboard statistics.</div>;

  const totalAgingAmount = 
    (stats.aging?.under_30?.amount || 0) +
    (stats.aging?.between_30_60?.amount || 0) +
    (stats.aging?.between_60_90?.amount || 0) +
    (stats.aging?.over_90?.amount || 0);

  return (
    <div>
      {/* Stat Cards */}
      <div className="grid-stats">
        <div className="card-stat">
          <span className="stat-label">Total Outstanding Invoices</span>
          <span className="stat-value" style={{ color: '#4f46e5' }}>
            ${totalAgingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            {stats.total_invoices} total uploaded
          </span>
        </div>
        <div className="card-stat">
          <span className="stat-label">Pending Approvals</span>
          <span className="stat-value" style={{ color: '#f59e0b' }}>
            {stats.pending_approvals}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Requires workflow review</span>
        </div>
        <div className="card-stat">
          <span className="stat-label">OCR Average Accuracy</span>
          <span className="stat-value" style={{ color: '#10b981' }}>
            {stats.ocr_accuracy_percentage}%
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Powered by AI extraction</span>
        </div>
        <div className="card-stat">
          <span className="stat-label">Avg. Turnaround Time</span>
          <span className="stat-value" style={{ color: '#0ea5e9' }}>
            {stats.avg_turnaround_hours}h
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Upload to payment advice</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Aging chart (SVG) */}
        <div className="chart-container">
          <h3 className="chart-title">Invoice Aging Distribution</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '180px', paddingTop: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
            {[
              { label: '< 30 Days', val: stats.aging?.under_30?.amount || 0, color: '#6366f1' },
              { label: '30-60 Days', val: stats.aging?.between_30_60?.amount || 0, color: '#818cf8' },
              { label: '60-90 Days', val: stats.aging?.between_60_90?.amount || 0, color: '#f59e0b' },
              { label: '90+ Days', val: stats.aging?.over_90?.amount || 0, color: '#ef4444' }
            ].map((col, idx) => {
              const maxVal = Math.max(totalAgingAmount, 1000);
              const pct = (col.val / maxVal) * 140; // max height 140px
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '20%' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                    ${Math.round(col.val)}
                  </div>
                  <div style={{ height: `${pct}px`, width: '100%', backgroundColor: col.color, borderRadius: '4px 4px 0 0', transition: 'height 0.5s ease-out' }}></div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.5rem', whiteSpace: 'nowrap' }}>
                    {col.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Invoice status counts */}
        <div className="chart-container">
          <h3 className="chart-title">Invoices Status Tracking</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
            {[
              { status: 'Uploaded', count: stats.status_counts?.UPLOADED || 0, pct: 100, color: '#94a3b8' },
              { status: 'Processing', count: stats.status_counts?.PROCESSING || 0, pct: 100, color: '#38bdf8' },
              { status: 'Approved', count: stats.status_counts?.APPROVED || 0, pct: 100, color: '#f59e0b' },
              { status: 'Paid', count: stats.status_counts?.PAID || 0, pct: 100, color: '#10b981' },
              { status: 'Rejected', count: stats.status_counts?.REJECTED || 0, pct: 100, color: '#f43f5e' }
            ].map((item, idx) => {
              const maxCount = Math.max(...Object.values(stats.status_counts || {}), 1);
              const barPct = (item.count / maxCount) * 100;
              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '80px', fontSize: '0.85rem', fontWeight: '500' }}>{item.status}</div>
                  <div style={{ flex: 1, height: '10px', backgroundColor: '#f1f5f9', borderRadius: '5px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${barPct}%`, backgroundColor: item.color, borderRadius: '5px' }}></div>
                  </div>
                  <div style={{ width: '30px', fontSize: '0.85rem', fontWeight: '700', textAlign: 'right' }}>{item.count}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Vendors list */}
      <div className="table-container">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
          Vendor Summary Analytics
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Vendor Name</th>
              <th>Total Invoice Count</th>
              <th>Accumulated Amount</th>
            </tr>
          </thead>
          <tbody>
            {stats.vendor_analytics?.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', color: '#64748b' }}>No vendor analytics data.</td>
              </tr>
            ) : (
              stats.vendor_analytics?.map((vendor, idx) => (
                <tr key={idx}>
                  <td>{vendor.vendor_name}</td>
                  <td>{vendor.invoice_count}</td>
                  <td style={{ fontWeight: '600' }}>${vendor.total_amount.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// INVOICES TAB COMPONENT
// ----------------------------------------------------
function InvoicesTab({ user }) {
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  // Upload Modes: 'single', 'bulk', 'email'
  const [uploadMode, setUploadMode] = useState('single');
  const [isDragging, setIsDragging] = useState(false);

  // Single Invoice Form
  const [formVendor, setFormVendor] = useState('');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('');
  const [formInvoiceDate, setFormInvoiceDate] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formFile, setFormFile] = useState(null);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);

  // Bulk Invoice Form
  const [bulkVendor, setBulkVendor] = useState('');
  const [bulkFiles, setBulkFiles] = useState([]);
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const bulkFileInputRef = useRef(null);

  // Email Ingestion Simulator
  const [emailSender, setEmailSender] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailFile, setEmailFile] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');
  const emailFileInputRef = useRef(null);

  useEffect(() => {
    fetchInvoices();
    fetchVendors();
  }, []);

  useEffect(() => {
    let intervalId;

    const hasTransitioning = invoices.some(
      (inv) =>
        inv.ocr_status === 'PROCESSING' ||
        inv.ocr_status === 'PENDING' ||
        inv.validation_status === 'PENDING' ||
        inv.matching_status === 'PENDING'
    );

    if (
      hasTransitioning ||
      (selectedInvoice &&
        (selectedInvoice.ocr_status === 'PROCESSING' ||
          selectedInvoice.ocr_status === 'PENDING' ||
          selectedInvoice.validation_status === 'PENDING' ||
          selectedInvoice.matching_status === 'PENDING'))
    ) {
      intervalId = setInterval(async () => {
        try {
          const res = await axios.get(`${API_BASE}/invoices/`);
          setInvoices(res.data);
          
          if (selectedInvoice) {
            const currentSelected = res.data.find(inv => inv.id === selectedInvoice.id);
            if (currentSelected) {
              setSelectedInvoice(currentSelected);
            }
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 2000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [invoices, selectedInvoice]);

  const fetchInvoices = async () => {
    try {
      const res = await axios.get(`${API_BASE}/invoices/`);
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await axios.get(`${API_BASE}/vendors/`);
      setVendors(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Drag & Drop event handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDropSingle = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFormFile(e.dataTransfer.files[0]);
    }
  };

  const handleDropBulk = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = Array.from(e.dataTransfer.files);
      setBulkFiles((prev) => [...prev, ...dropped]);
    }
  };

  const handleDropEmail = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setEmailFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formVendor || !formInvoiceNumber || !formInvoiceDate || !formAmount || !formFile) {
      setFormError('All fields including the invoice file are required.');
      return;
    }

    const formData = new FormData();
    formData.append('vendor', formVendor);
    formData.append('invoice_number', formInvoiceNumber);
    formData.append('invoice_date', formInvoiceDate);
    formData.append('amount', formAmount);
    formData.append('invoice_file', formFile);

    try {
      await axios.post(`${API_BASE}/invoices/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      // Reset form
      setFormVendor('');
      setFormInvoiceNumber('');
      setFormInvoiceDate('');
      setFormAmount('');
      setFormFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setFormError(errorMsg);
      } else {
        setFormError(err.response?.data?.error || 'Failed to upload invoice.');
      }
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccess('');

    if (!bulkVendor) {
      setBulkError('Vendor selection is required.');
      return;
    }
    if (bulkFiles.length === 0) {
      setBulkError('At least one file must be selected for bulk upload.');
      return;
    }

    const formData = new FormData();
    formData.append('vendor', bulkVendor);
    bulkFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const res = await axios.post(`${API_BASE}/invoices/bulk-upload/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setBulkSuccess(`Successfully uploaded ${res.data.uploaded_count} invoices.`);
      if (res.data.invalid_files && res.data.invalid_files.length > 0) {
        setBulkError(`Skipped invalid files: ${res.data.invalid_files.join(', ')}`);
      }
      setBulkFiles([]);
      setBulkVendor('');
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setBulkError(errorMsg);
      } else {
        setBulkError(err.response?.data?.error || 'Failed to execute bulk upload.');
      }
    }
  };

  const handleEmailIngestion = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');

    if (!emailSender || !emailSubject || !emailFile) {
      setEmailError('Sender email, subject, and file attachment are required.');
      return;
    }

    const formData = new FormData();
    formData.append('sender', emailSender);
    formData.append('subject', emailSubject);
    formData.append('file', emailFile);

    try {
      const res = await axios.post(`${API_BASE}/invoices/email-ingestion/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setEmailSuccess(`Simulation success! Invoice ${res.data.invoice_number} created from email.`);
      setEmailSender('');
      setEmailSubject('');
      setEmailFile(null);
      if (emailFileInputRef.current) emailFileInputRef.current.value = '';
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setEmailError(errorMsg);
      } else {
        setEmailError(err.response?.data?.error || 'Failed to simulate email ingestion.');
      }
    }
  };

  const triggerOCR = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoices/${id}/process-ocr/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        // Refresh details
        const details = await axios.get(`${API_BASE}/invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      alert('OCR error: ' + (err.response?.data?.error || 'OCR Extraction failed. Check Mistral settings.'));
    }
  };

  const triggerValidation = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoices/${id}/validate/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerTwoWayMatch = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoices/${id}/two-way-match/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerThreeWayMatch = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoices/${id}/three-way-match/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerWorkflow = async (id) => {
    try {
      await axios.post(`${API_BASE}/approvals/trigger-approval/${id}/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedInvoice ? '1fr 0.8fr 0.8fr' : '1fr', gap: '1.5rem' }}>
      
      {/* List and form */}
      <div>
        {/* Upload Form Tabs */}
        {(user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN') && (
          <div className="chart-container" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', marginBottom: '1.25rem', paddingBottom: '0.5rem' }}>
              <button
                type="button"
                className={`btn ${uploadMode === 'single' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setUploadMode('single')}
              >
                Single Upload
              </button>
              <button
                type="button"
                className={`btn ${uploadMode === 'bulk' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setUploadMode('bulk')}
              >
                Bulk Upload
              </button>
              <button
                type="button"
                className={`btn ${uploadMode === 'email' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setUploadMode('email')}
              >
                Email Ingestion
              </button>
            </div>

            {uploadMode === 'single' && (
              <div>
                <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                  <UploadCloud size={20} />
                  <span>Upload Single Invoice</span>
                </h3>
                {formError && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                    {formError}
                  </div>
                )}
                <form onSubmit={handleUpload}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Vendor</label>
                      <select className="form-control" value={formVendor} onChange={(e) => setFormVendor(e.target.value)}>
                        <option value="">Select Vendor...</option>
                        {vendors.map((v) => (
                          <option key={v.id} value={v.id}>{v.vendor_name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Invoice Number</label>
                      <input type="text" className="form-control" placeholder="e.g. INV-100" value={formInvoiceNumber} onChange={(e) => setFormInvoiceNumber(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Invoice Date</label>
                      <input type="date" className="form-control" value={formInvoiceDate} onChange={(e) => setFormInvoiceDate(e.target.value)} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Total Amount</label>
                      <input type="number" step="0.01" className="form-control" placeholder="0.00" value={formAmount} onChange={(e) => setFormAmount(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Drag & Drop File</label>
                    <div
                      className="dropzone"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDropSingle}
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                        backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                        borderStyle: 'dashed',
                        borderWidth: '2px',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        textAlign: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                      {formFile ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
                          Selected: {formFile.name} ({(formFile.size / 1024).toFixed(1)} KB)
                        </p>
                      ) : (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Drag & drop file here, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                        </p>
                      )}
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={(e) => setFormFile(e.target.files[0])}
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    <Plus size={16} />
                    Upload Invoice
                  </button>
                </form>
              </div>
            )}

            {uploadMode === 'bulk' && (
              <div>
                <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                  <UploadCloud size={20} />
                  <span>Bulk Invoice Ingestion</span>
                </h3>
                {bulkError && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                    {bulkError}
                  </div>
                )}
                {bulkSuccess && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
                    {bulkSuccess}
                  </div>
                )}
                <form onSubmit={handleBulkUpload}>
                  <div className="form-group">
                    <label className="form-label">Vendor</label>
                    <select className="form-control" value={bulkVendor} onChange={(e) => setBulkVendor(e.target.value)}>
                      <option value="">Select Vendor...</option>
                      {vendors.map((v) => (
                        <option key={v.id} value={v.id}>{v.vendor_name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Drag & Drop Files</label>
                    <div
                      className="dropzone"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDropBulk}
                      onClick={() => bulkFileInputRef.current?.click()}
                      style={{
                        borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                        backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                        borderStyle: 'dashed',
                        borderWidth: '2px',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        textAlign: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Drag & drop multiple files, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                      </p>
                      <input
                        type="file"
                        multiple
                        ref={bulkFileInputRef}
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const selected = Array.from(e.target.files);
                          setBulkFiles((prev) => [...prev, ...selected]);
                        }}
                      />
                    </div>
                  </div>

                  {bulkFiles.length > 0 && (
                    <div style={{ marginBottom: '1.25rem' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>Selected Files ({bulkFiles.length}):</p>
                      <ul style={{ listStyle: 'none', padding: 0 }}>
                        {bulkFiles.map((file, idx) => (
                          <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#f1f5f9', borderRadius: '6px', marginBottom: '0.25rem', fontSize: '0.8rem' }}>
                            <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '300px' }}>{file.name}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span>({(file.size / 1024).toFixed(1)} KB)</span>
                              <button
                                type="button"
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  setBulkFiles((prev) => prev.filter((_, i) => i !== idx));
                                }}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                              >
                                &times;
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Upload Bulk Invoices
                  </button>
                </form>
              </div>
            )}

            {uploadMode === 'email' && (
              <div>
                <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                  <UploadCloud size={20} />
                  <span>Email Ingestion Simulator</span>
                </h3>
                {emailError && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                    {emailError}
                  </div>
                )}
                {emailSuccess && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
                    {emailSuccess}
                  </div>
                )}
                <form onSubmit={handleEmailIngestion}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Sender Email</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="e.g. billing@acme.com"
                        value={emailSender}
                        onChange={(e) => setEmailSender(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Subject</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Invoice #INV-8827"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Attachment</label>
                    <div
                      className="dropzone"
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDropEmail}
                      onClick={() => emailFileInputRef.current?.click()}
                      style={{
                        borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                        backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                        borderStyle: 'dashed',
                        borderWidth: '2px',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        textAlign: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                      {emailFile ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
                          Attachment: {emailFile.name} ({(emailFile.size / 1024).toFixed(1)} KB)
                        </p>
                      ) : (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Drag & drop attachment here, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                        </p>
                      )}
                      <input
                        type="file"
                        ref={emailFileInputRef}
                        style={{ display: 'none' }}
                        onChange={(e) => setEmailFile(e.target.files[0])}
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Simulate Email Ingest
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Invoice list */}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>OCR Status</th>
                <th>Validation</th>
                <th>Matching</th>
                <th>Workflow</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center' }}>Loading invoices...</td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: '#64748b' }}>No invoices uploaded yet.</td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} style={{ cursor: 'pointer', backgroundColor: selectedInvoice?.id === inv.id ? '#f1f5f9' : 'transparent' }} onClick={() => setSelectedInvoice(inv)}>
                    <td style={{ fontWeight: '600' }}>{inv.invoice_number}</td>
                    <td>{inv.vendor_name || `Vendor #${inv.vendor}`}</td>
                    <td>${floatVal(inv.amount).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${inv.ocr_status === 'COMPLETED' ? 'badge-success' : inv.ocr_status === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>
                        {inv.ocr_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${inv.validation_status === 'PASSED' ? 'badge-success' : inv.validation_status === 'FAILED' ? 'badge-danger' : 'badge-info'}`}>
                        {inv.validation_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${inv.matching_status === 'MATCHED' ? 'badge-success' : inv.matching_status === 'FAILED' ? 'badge-danger' : 'badge-info'}`}>
                        {inv.matching_status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${inv.status === 'PAID' ? 'badge-success' : inv.status === 'APPROVED' ? 'badge-info' : inv.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out details view */}
      {selectedInvoice && (
        <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '3px solid var(--primary)', alignSelf: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Invoice {selectedInvoice.invoice_number}</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedInvoice(null)}>Close</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
            <div><strong style={{ color: '#64748b' }}>Date:</strong> {selectedInvoice.invoice_date}</div>
            <div><strong style={{ color: '#64748b' }}>Amount:</strong> ${floatVal(selectedInvoice.amount).toFixed(2)}</div>
            <div><strong style={{ color: '#64748b' }}>OCR Status:</strong> {selectedInvoice.ocr_status}</div>
            <div><strong style={{ color: '#64748b' }}>Workflow:</strong> {selectedInvoice.status}</div>
          </div>

          {/* Action Center - Simplified to Live Checklist and Approval Preview */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.75rem' }}>Pipeline Status</div>
            
            {/* Pipeline Status Checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
              {/* OCR Step */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                {selectedInvoice.ocr_status === 'COMPLETED' ? (
                  <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                ) : selectedInvoice.ocr_status === 'FAILED' ? (
                  <XCircle size={16} style={{ color: 'var(--danger)' }} />
                ) : selectedInvoice.ocr_status === 'PROCESSING' ? (
                  <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                ) : (
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                )}
                <span>
                  OCR Extraction: {' '}
                  <strong style={{ color: selectedInvoice.ocr_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.ocr_status === 'COMPLETED' ? 'var(--success)' : 'inherit' }}>
                    {selectedInvoice.ocr_status === 'PROCESSING' ? 'Working...' : selectedInvoice.ocr_status}
                  </strong>
                </span>
              </div>

              {/* Validation Step */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                {selectedInvoice.validation_status === 'PASSED' ? (
                  <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                ) : selectedInvoice.validation_status === 'FAILED' ? (
                  <XCircle size={16} style={{ color: 'var(--danger)' }} />
                ) : (selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? (
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                ) : (
                  <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                )}
                <span>
                  Compliance Validation: {' '}
                  <strong style={{ color: selectedInvoice.validation_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.validation_status === 'PASSED' ? 'var(--success)' : 'inherit' }}>
                    {selectedInvoice.validation_status === 'PENDING' ? (
                      (selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? 'Waiting for OCR...' : 'Checking Compliance...'
                    ) : selectedInvoice.validation_status}
                  </strong>
                </span>
              </div>

              {/* Matching Step */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                {selectedInvoice.matching_status === 'MATCHED' ? (
                  <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                ) : selectedInvoice.matching_status === 'FAILED' ? (
                  <XCircle size={16} style={{ color: 'var(--danger)' }} />
                ) : (selectedInvoice.validation_status === 'PENDING' || selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? (
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                ) : (
                  <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                )}
                <span>
                  PO & GRN Matching: {' '}
                  <strong style={{ color: selectedInvoice.matching_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.matching_status === 'MATCHED' ? 'var(--success)' : 'inherit' }}>
                    {selectedInvoice.matching_status === 'PENDING' ? (
                      (selectedInvoice.validation_status === 'PENDING' || selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? 'Waiting for Validation...' : 'Matching PO/GRN...'
                    ) : selectedInvoice.matching_status}
                  </strong>
                </span>
              </div>
            </div>

            {/* Required Approvals preview */}
            {selectedInvoice.required_approvals && selectedInvoice.required_approvals.length > 0 && (
              <div style={{ padding: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '6px', marginBottom: '1rem', marginTop: '1rem' }}>
                <div style={{ fontWeight: '600', color: '#166534', fontSize: '0.85rem' }}>
                  Requires {selectedInvoice.required_approvals.length} Approval{selectedInvoice.required_approvals.length > 1 ? 's' : ''}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#15803d', marginTop: '0.25rem', lineHeight: '1.4' }}>
                  {selectedInvoice.required_approvals.map(app => {
                    const roleLabels = {
                      'ADMIN': 'Admin',
                      'AP_EXECUTIVE': 'AP Executive',
                      'MANAGER': 'Manager',
                      'FINANCE_HEAD': 'Finance Head'
                    };
                    return `Level ${app.level}: ${roleLabels[app.role] || app.role}`;
                  }).join(' ➔ ')}
                </div>
              </div>
            )}

            {/* Start Approvals Button */}
            {selectedInvoice.status === 'UPLOADED' && (
              <button 
                className="btn btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }} 
                onClick={() => triggerWorkflow(selectedInvoice.id)}
                disabled={
                  selectedInvoice.ocr_status === 'PROCESSING' || 
                  selectedInvoice.ocr_status === 'PENDING' || 
                  selectedInvoice.validation_status === 'PENDING' || 
                  selectedInvoice.matching_status === 'PENDING'
                }
              >
                Start Approvals
              </button>
            )}
          </div>

          {/* Validation & Matching Warnings */}
          {(selectedInvoice.validation_errors?.length > 0 || selectedInvoice.matching_errors?.length > 0) && (
            <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px' }}>
              <h4 style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.5rem' }}>
                <AlertTriangle size={15} />
                <span>Exceptions Found</span>
              </h4>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.78rem', color: '#b91c1c', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {selectedInvoice.validation_errors?.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
                {selectedInvoice.matching_errors?.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* OCR extracted details */}
          <div className="detail-box" style={{ padding: '1rem', fontSize: '0.8rem' }}>
            <div style={{ fontWeight: '700', marginBottom: '0.5rem' }}>AI Extracted Fields</div>
            {selectedInvoice.extracted_data ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div><strong>Vendor:</strong> {selectedInvoice.extracted_data.vendor_name || 'N/A'}</div>
                <div><strong>GSTIN:</strong> {selectedInvoice.extracted_data.vendor_gstin || 'N/A'}</div>
                <div><strong>PO Ref:</strong> {selectedInvoice.extracted_data.po_number || 'N/A'}</div>
                <div><strong>GRN Ref:</strong> {selectedInvoice.extracted_data.grn_number || 'N/A'}</div>
                <div><strong>Subtotal:</strong> {selectedInvoice.extracted_data.subtotal || 'N/A'}</div>
                <div><strong>Tax Amount:</strong> {selectedInvoice.extracted_data.tax_amount || 'N/A'}</div>
                <div style={{ marginTop: '0.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.5rem' }}>
                  <strong>Line Items:</strong>
                  {selectedInvoice.extracted_data.line_items?.map((item, idx) => (
                    <div key={idx} style={{ fontSize: '0.75rem', color: '#64748b', padding: '0.25rem 0' }}>
                      - {item.description} (Qty: {item.quantity}, Price: {item.unit_price})
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ color: '#64748b' }}>OCR extraction not run or failed. Run OCR to extract fields.</div>
            )}
          </div>
        </div>
      )}

      {/* Raw OCR Text View */}
      {selectedInvoice && (
        <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '3px solid var(--info)', alignSelf: 'start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} />
              <span>Tesseract OCR Raw Output</span>
            </h3>
          </div>
          <div style={{ 
            backgroundColor: '#0f172a', 
            color: '#38bdf8', 
            fontFamily: 'Consolas, Monaco, monospace', 
            fontSize: '0.75rem', 
            padding: '1.25rem', 
            borderRadius: '8px', 
            border: '1px solid var(--border)',
            minHeight: '200px',
            maxHeight: '600px', 
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.5'
          }}>
            {selectedInvoice.raw_extracted_text ? (
              selectedInvoice.raw_extracted_text
            ) : (
              <span style={{ color: '#64748b', fontStyle: 'italic' }}>
                No raw OCR text available. Run OCR extraction first.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// APPROVALS TAB COMPONENT
// ----------------------------------------------------
function ApprovalsTab({ user }) {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState('');

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      const res = await axios.get(`${API_BASE}/approvals/pending/`);
      setApprovals(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await axios.post(`${API_BASE}/approvals/${id}/action/`, {
        action,
        comments
      });
      setComments('');
      fetchPendingApprovals();
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    }
  };

  return (
    <div>
      <div className="table-container">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
          Invoices Awaiting Your Review ({user.role?.replace('_', ' ')})
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Invoice Number</th>
              <th>Amount</th>
              <th>Required Role</th>
              <th>Requested Level</th>
              <th>Comments</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>Loading pending reviews...</td>
              </tr>
            ) : approvals.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>No invoices pending approval.</td>
              </tr>
            ) : (
              approvals.map((app) => (
                <tr key={app.id}>
                  <td style={{ fontWeight: '600' }}>
                    <div>{app.invoice_number || `ID: ${app.invoice}`}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal' }}>
                      {app.vendor_name || 'Unknown Vendor'}
                    </div>
                  </td>
                  <td style={{ fontWeight: '600' }}>
                    ${floatVal(app.invoice_amount).toFixed(2)}
                  </td>
                  <td>
                    <span className="badge badge-info">{app.role}</span>
                  </td>
                  <td>{app.level}</td>
                  <td>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Add comments..."
                      onChange={(e) => setComments(e.target.value)}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleAction(app.id, 'APPROVE')}>
                        Approve
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleAction(app.id, 'REJECT')}>
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// VENDORS TAB COMPONENT
// ----------------------------------------------------
function VendorsTab({ user }) {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gst, setGst] = useState('');
  const [bank, setBank] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const res = await axios.get(`${API_BASE}/vendors/`);
      setVendors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || !gst || !bank || !ifsc) {
      setError('All fields are required.');
      return;
    }

    try {
      await axios.post(`${API_BASE}/vendors/`, {
        vendor_name: name,
        email,
        phone,
        address,
        gst_number: gst,
        bank_account: bank,
        ifsc_code: ifsc
      });
      // Clear fields
      setName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setGst('');
      setBank('');
      setIfsc('');
      fetchVendors();
    } catch (err) {
      setError(err.response?.data?.gst_number?.[0] || 'Failed to onboard vendor.');
    }
  };

  const approveOnboarding = async (id) => {
    try {
      await axios.post(`${API_BASE}/vendors/${id}/approve-onboarding/`);
      fetchVendors();
    } catch (err) {
      console.error(err);
    }
  };

  const rejectOnboarding = async (id) => {
    try {
      await axios.post(`${API_BASE}/vendors/${id}/reject-onboarding/`);
      fetchVendors();
    } catch (err) {
      console.error(err);
    }
  };

  const canRegister = user && (user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: canRegister ? '1.2fr 0.8fr' : '1fr', gap: '2rem' }}>
      
      {/* Vendor List */}
      <div className="table-container">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
          Vendor Master Records
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Vendor Name</th>
              <th>GSTIN</th>
              <th>Bank Account</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center' }}>Loading vendors...</td>
              </tr>
            ) : vendors.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#64748b' }}>No vendors onboarding yet.</td>
              </tr>
            ) : (
              vendors.map((v) => (
                <tr key={v.id}>
                  <td style={{ fontWeight: '600' }}>{v.vendor_name}</td>
                  <td>{v.gst_number}</td>
                  <td>
                    <div style={{ fontSize: '0.85rem' }}>{v.bank_account}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>IFSC: {v.ifsc_code}</div>
                  </td>
                  <td>
                    <span className={`badge ${v.status === 'APPROVED' ? 'badge-success' : v.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                      {v.status}
                    </span>
                  </td>
                  <td>
                    {v.status === 'PENDING' && (
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button className="btn btn-success btn-sm" onClick={() => approveOnboarding(v.id)}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => rejectOnboarding(v.id)}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Onboard Vendor Form */}
      {canRegister && (
        <div className="chart-container" style={{ alignSelf: 'start' }}>
          <h3 className="chart-title">Onboard New Vendor</h3>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Vendor Name</label>
              <input type="text" className="form-control" placeholder="e.g. Acme Corp" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" placeholder="acme@corp.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="text" className="form-control" placeholder="+12345678" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input type="text" className="form-control" placeholder="123 Street Address" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">GSTIN (GST Number)</label>
              <input type="text" className="form-control" placeholder="15-digit code" value={gst} onChange={(e) => setGst(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Bank Account Number</label>
              <input type="text" className="form-control" placeholder="Acc Number" value={bank} onChange={(e) => setBank(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">IFSC Code</label>
              <input type="text" className="form-control" placeholder="IFSC Code" value={ifsc} onChange={(e) => setIfsc(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Register Vendor
            </button>
          </form>
        </div>
      )}

    </div>
  );
}

// ----------------------------------------------------
// PAYMENTS TAB COMPONENT
// ----------------------------------------------------
function PaymentsTab() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await axios.get(`${API_BASE}/payments/`);
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async (invoiceId) => {
    try {
      await axios.post(`${API_BASE}/invoices/${invoiceId}/pay/`);
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.error || 'Payment execution failed.');
    }
  };

  return (
    <div>
      <div className="table-container">
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
          Payment Requests & Banking Settlement status
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Invoice Number</th>
              <th>Vendor</th>
              <th>Amount</th>
              <th>Transaction ID</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>Loading payment registers...</td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>No payment advice registers created. Try approving an invoice and running pay.</td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: '600' }}>{p.invoice_number}</td>
                  <td>{p.vendor_name}</td>
                  <td style={{ fontWeight: '600' }}>${floatVal(p.amount).toFixed(2)}</td>
                  <td><code>{p.payment_reference || 'N/A'}</code></td>
                  <td>
                    <span className={`badge ${p.status === 'COMPLETED' ? 'badge-success' : p.status === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td>
                    {p.status !== 'COMPLETED' && (
                      <button className="btn btn-primary btn-sm" onClick={() => processPayment(p.invoice)}>
                        Process Settlement
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// REPORTS TAB COMPONENT
// ----------------------------------------------------
function ReportsTab() {
  const [reportType, setReportType] = useState('ap-aging');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const runReport = async () => {
    setLoading(true);
    setReportData(null);
    try {
      const res = await axios.get(`${API_BASE}/reports/${reportType}/`);
      setReportData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Selector and run */}
      <div className="chart-container" style={{ display: 'flex', gap: '1rem', alignItems: 'end', marginBottom: '2rem' }}>
        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
          <label className="form-label">Report Type</label>
          <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="ap-aging">Accounts Payable Aging Report</option>
            <option value="invoice-status">Invoice Pipeline Status Report</option>
            <option value="exceptions">Matching & Validation Exceptions Report</option>
            <option value="audit-logs">Audit Log Report</option>
            <option value="gst-tax">GST / Tax Accumulation Report</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={runReport} style={{ height: '40px' }}>
          <FileSpreadsheet size={16} />
          Execute Report
        </button>
      </div>

      {/* Display Report Data */}
      {loading && <div>Executing database fetch and aggregation...</div>}

      {reportData && (
        <div className="table-container">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600', display: 'flex', justifyContent: 'space-between' }}>
            <span>Report Results</span>
            <button className="btn btn-secondary btn-sm" onClick={() => window.print()} style={{ height: '28px', padding: '0 0.5rem' }}>Print Report</button>
          </div>

          {/* AP AGING VIEW */}
          {reportType === 'ap-aging' && (
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Vendor</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Aging Days</th>
                </tr>
              </thead>
              <tbody>
                {['under_30', 'between_30_60', 'between_60_90', 'over_90'].map(cat => {
                  const rows = reportData[cat] || [];
                  return (
                    <React.Fragment key={cat}>
                      <tr style={{ backgroundColor: '#f1f5f9' }}>
                        <td colSpan="5" style={{ fontWeight: '700', fontSize: '0.78rem', textTransform: 'uppercase', color: '#475569' }}>
                          Category: {cat.replace('_', ' ')}
                        </td>
                      </tr>
                      {rows.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{ fontSize: '0.8rem', color: '#94a3b8', paddingLeft: '2rem' }}>No outstanding invoices in this range.</td>
                        </tr>
                      ) : (
                        rows.map((r, idx) => (
                          <tr key={idx}>
                            <td>{r.invoice_number}</td>
                            <td>{r.vendor_name}</td>
                            <td>{r.invoice_date}</td>
                            <td style={{ fontWeight: '600' }}>${r.amount}</td>
                            <td>{r.age_days} days</td>
                          </tr>
                        ))
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* INVOICE STATUS VIEW */}
          {reportType === 'invoice-status' && (
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Validation</th>
                  <th>Matching</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((r, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>{r.invoice_number}</td>
                    <td>{r.vendor_name}</td>
                    <td>${r.amount}</td>
                    <td><span className="badge badge-info">{r.status}</span></td>
                    <td><span className={`badge ${r.validation_status === 'PASSED' ? 'badge-success' : 'badge-danger'}`}>{r.validation_status}</span></td>
                    <td><span className={`badge ${r.matching_status === 'MATCHED' ? 'badge-success' : 'badge-danger'}`}>{r.matching_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* EXCEPTIONS VIEW */}
          {reportType === 'exceptions' && (
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th>Validation Failures</th>
                  <th>Matching Failures</th>
                </tr>
              </thead>
              <tbody>
                {reportData.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#64748b' }}>No invoice exceptions registered.</td>
                  </tr>
                ) : (
                  reportData.map((r, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: '600' }}>{r.invoice_number}</td>
                      <td>{r.vendor_name}</td>
                      <td>${r.amount}</td>
                      <td>
                        <ul style={{ paddingLeft: '1rem', fontSize: '0.8rem', color: '#ef4444' }}>
                          {r.validation_errors.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      </td>
                      <td>
                        <ul style={{ paddingLeft: '1rem', fontSize: '0.8rem', color: '#ef4444' }}>
                          {r.matching_errors.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* AUDIT LOGS VIEW */}
          {reportType === 'audit-logs' && (
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Invoice</th>
                  <th>Executor</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((r, idx) => (
                  <tr key={idx}>
                    <td>{new Date(r.created_at).toLocaleString()}</td>
                    <td>{r.invoice || 'System'}</td>
                    <td>{r.username || 'System'}</td>
                    <td><span className="badge badge-info">{r.action}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{r.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* GST TAX VIEW */}
          {reportType === 'gst-tax' && (
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Vendor</th>
                  <th>GSTIN</th>
                  <th>Subtotal</th>
                  <th>Tax Amount</th>
                  <th>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((r, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>{r.invoice_number}</td>
                    <td>{r.vendor_name}</td>
                    <td><code>{r.gstin || 'N/A'}</code></td>
                    <td>${r.taxable_amount.toFixed(2)}</td>
                    <td>${r.tax_amount.toFixed(2)}</td>
                    <td style={{ fontWeight: '700' }}>${r.total_amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// PURCHASE ORDERS TAB COMPONENT
// ----------------------------------------------------
function PurchaseOrdersTab({ user }) {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedPO, setSelectedPO] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [poNumber, setPoNumber] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [items, setItems] = useState([{ description: '', quantity: 1, unit_price: '' }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPurchaseOrders();
    fetchVendors();
  }, []);

  const fetchPurchaseOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/purchase-orders/`);
      setPurchaseOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await axios.get(`${API_BASE}/vendors/`);
      setVendors(res.data.filter(v => v.status === 'APPROVED'));
    } catch (err) {
      console.error(err);
    }
  };

  // Add a line item row to the form
  const handleAddItemRow = () => {
    setItems([...items, { description: '', quantity: 1, unit_price: '' }]);
  };

  // Remove a line item row from the form
  const handleRemoveItemRow = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Update item field value
  const handleItemFieldChange = (index, field, value) => {
    const updated = items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setItems(updated);
  };

  // Auto calculate total PO amount
  const calculateTotalAmount = () => {
    return items.reduce((sum, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.unit_price) || 0;
      return sum + (qty * price);
    }, 0);
  };

  const handleCreatePO = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!poNumber.trim()) {
      setError('PO Number is required.');
      return;
    }
    if (!vendorId) {
      setError('Vendor is required.');
      return;
    }

    // Validate items
    for (const item of items) {
      if (!item.description.trim()) {
        setError('Item description is required.');
        return;
      }
      if (parseInt(item.quantity) <= 0) {
        setError('Item quantity must be greater than 0.');
        return;
      }
      if (parseFloat(item.unit_price) < 0) {
        setError('Item price cannot be negative.');
        return;
      }
    }

    const payload = {
      po_number: poNumber,
      vendor: parseInt(vendorId),
      total_amount: calculateTotalAmount(),
      items: items.map(item => ({
        description: item.description,
        quantity: parseInt(item.quantity),
        unit_price: parseFloat(item.unit_price) || 0
      }))
    };

    try {
      await axios.post(`${API_BASE}/purchase-orders/`, payload);
      setSuccess(`Purchase Order ${poNumber} created successfully!`);
      setPoNumber('');
      setVendorId('');
      setItems([{ description: '', quantity: 1, unit_price: '' }]);
      fetchPurchaseOrders();
    } catch (err) {
      setError(err.response?.data?.po_number?.[0] || err.response?.data?.error || 'Failed to create Purchase Order.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedPO ? '1.1fr 0.9fr' : '1.2fr 0.8fr', gap: '2rem' }}>
      
      {/* List section */}
      <div>
        <div className="table-container">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
            Purchase Orders
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Vendor</th>
                <th>Total Amount</th>
                <th>Date</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>Loading Purchase Orders...</td>
                </tr>
              ) : purchaseOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: '#64748b' }}>No Purchase Orders found.</td>
                </tr>
              ) : (
                purchaseOrders.map((po) => (
                  <tr key={po.id} style={{ cursor: 'pointer', backgroundColor: selectedPO?.id === po.id ? '#f1f5f9' : 'transparent' }} onClick={() => setSelectedPO(po)}>
                    <td style={{ fontWeight: '600' }}>{po.po_number}</td>
                    <td>{vendors.find(v => v.id === po.vendor)?.vendor_name || `Vendor #${po.vendor}`}</td>
                    <td style={{ fontWeight: '600' }}>${floatVal(po.total_amount).toFixed(2)}</td>
                    <td>{po.created_at ? new Date(po.created_at).toLocaleDateString() : 'N/A'}</td>
                    <td>{po.items?.length || 0} items</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details or Form panel */}
      {selectedPO ? (
        <div className="chart-container" style={{ alignSelf: 'start', borderLeft: '3px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Details for PO {selectedPO.po_number}</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedPO(null)}>Close</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
            <div><strong>Vendor:</strong> {vendors.find(v => v.id === selectedPO.vendor)?.vendor_name || `Vendor #${selectedPO.vendor}`}</div>
            <div><strong>Total Amount:</strong> ${floatVal(selectedPO.total_amount).toFixed(2)}</div>
            <div><strong>Date Created:</strong> {new Date(selectedPO.created_at).toLocaleString()}</div>
          </div>

          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem' }}>PO Line Items</div>
          <div className="table-container" style={{ maxHeight: '250px', overflowY: 'auto' }}>
            <table className="table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedPO.items?.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>${floatVal(item.unit_price).toFixed(2)}</td>
                    <td>${(item.quantity * floatVal(item.unit_price)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="chart-container" style={{ alignSelf: 'start' }}>
          <h3 className="chart-title">Create New Purchase Order</h3>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
              {success}
            </div>
          )}
          <form onSubmit={handleCreatePO}>
            <div className="form-group">
              <label className="form-label">PO Number</label>
              <input type="text" className="form-control" placeholder="e.g. PO-2026-0001" value={poNumber} onChange={(e) => setPoNumber(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Vendor</label>
              <select className="form-control" value={vendorId} onChange={(e) => setVendorId(e.target.value)} required>
                <option value="">Select Vendor...</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.vendor_name}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="form-label" style={{ marginBottom: 0 }}>PO Items</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddItemRow}>+ Add Item</button>
              </div>

              <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '0.25rem' }}>
                {items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Item Description" 
                      value={item.description} 
                      onChange={(e) => handleItemFieldChange(idx, 'description', e.target.value)} 
                      style={{ flex: 2 }} 
                      required 
                    />
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="Qty" 
                      value={item.quantity} 
                      onChange={(e) => handleItemFieldChange(idx, 'quantity', e.target.value)} 
                      style={{ flex: 0.8 }} 
                      min="1" 
                      required 
                    />
                    <input 
                      type="number" 
                      step="0.01" 
                      className="form-control" 
                      placeholder="Price" 
                      value={item.unit_price} 
                      onChange={(e) => handleItemFieldChange(idx, 'unit_price', e.target.value)} 
                      style={{ flex: 1.2 }} 
                      required 
                    />
                    {items.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => handleRemoveItemRow(idx)} 
                        style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '1.25rem', cursor: 'pointer' }}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', fontWeight: '700' }}>
              <span>Total Amount:</span>
              <span>${calculateTotalAmount().toFixed(2)}</span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Purchase Order</button>
          </form>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// GOODS RECEIPTS TAB COMPONENT
// ----------------------------------------------------
function GoodsReceiptsTab({ user }) {
  const [goodsReceipts, setGoodsReceipts] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [selectedGRN, setSelectedGRN] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [grnNumber, setGrnNumber] = useState('');
  const [poId, setPoId] = useState('');
  const [items, setItems] = useState([{ description: '', quantity_received: 1 }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchGoodsReceipts();
    fetchPurchaseOrders();
  }, []);

  const fetchGoodsReceipts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/goods-receipts/`);
      setGoodsReceipts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPurchaseOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE}/purchase-orders/`);
      setPurchaseOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Prefill items from selected PO
  const handlePOChange = (e) => {
    const selectedPoId = e.target.value;
    setPoId(selectedPoId);

    if (selectedPoId) {
      const poObj = purchaseOrders.find(p => p.id === parseInt(selectedPoId));
      if (poObj && poObj.items) {
        const poItems = poObj.items.map(item => ({
          description: item.description,
          quantity_received: item.quantity
        }));
        setItems(poItems);
      }
    } else {
      setItems([{ description: '', quantity_received: 1 }]);
    }
  };

  // Add a line item row to the form
  const handleAddItemRow = () => {
    setItems([...items, { description: '', quantity_received: 1 }]);
  };

  // Remove a line item row from the form
  const handleRemoveItemRow = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  // Update item field value
  const handleItemFieldChange = (index, field, value) => {
    const updated = items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setItems(updated);
  };

  const handleCreateGRN = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!grnNumber.trim()) {
      setError('GRN Number is required.');
      return;
    }
    if (!poId) {
      setError('Purchase Order is required.');
      return;
    }

    // Validate items
    for (const item of items) {
      if (!item.description.trim()) {
        setError('Item description is required.');
        return;
      }
      if (parseInt(item.quantity_received) <= 0) {
        setError('Received quantity must be greater than 0.');
        return;
      }
    }

    const payload = {
      grn_number: grnNumber,
      purchase_order: parseInt(poId),
      items: items.map(item => ({
        description: item.description,
        quantity_received: parseInt(item.quantity_received)
      }))
    };

    try {
      await axios.post(`${API_BASE}/goods-receipts/`, payload);
      setSuccess(`Goods Receipt Note ${grnNumber} logged successfully!`);
      setGrnNumber('');
      setPoId('');
      setItems([{ description: '', quantity_received: 1 }]);
      fetchGoodsReceipts();
    } catch (err) {
      setError(err.response?.data?.grn_number?.[0] || err.response?.data?.error || 'Failed to create Goods Receipt Note.');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedGRN ? '1.1fr 0.9fr' : '1.2fr 0.8fr', gap: '2rem' }}>
      
      {/* List section */}
      <div>
        <div className="table-container">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600' }}>
            Goods Receipt Notes (GRN)
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>GRN Number</th>
                <th>Purchase Order</th>
                <th>Items Count</th>
                <th>Date Logged</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>Loading Goods Receipts...</td>
                </tr>
              ) : goodsReceipts.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: '#64748b' }}>No Goods Receipts found.</td>
                </tr>
              ) : (
                goodsReceipts.map((grn) => (
                  <tr key={grn.id} style={{ cursor: 'pointer', backgroundColor: selectedGRN?.id === grn.id ? '#f1f5f9' : 'transparent' }} onClick={() => setSelectedGRN(grn)}>
                    <td style={{ fontWeight: '600' }}>{grn.grn_number}</td>
                    <td>{purchaseOrders.find(p => p.id === grn.purchase_order)?.po_number || `PO #${grn.purchase_order}`}</td>
                    <td>{grn.items?.length || 0} items</td>
                    <td>{grn.created_at ? new Date(grn.created_at).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details or Form panel */}
      {selectedGRN ? (
        <div className="chart-container" style={{ alignSelf: 'start', borderLeft: '3px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Details for GRN {selectedGRN.grn_number}</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedGRN(null)}>Close</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
            <div><strong>Linked PO:</strong> {purchaseOrders.find(p => p.id === selectedGRN.purchase_order)?.po_number || `PO #${selectedGRN.purchase_order}`}</div>
            <div><strong>Date Logged:</strong> {new Date(selectedGRN.created_at).toLocaleString()}</div>
          </div>

          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem' }}>GRN Line Items</div>
          <div className="table-container" style={{ maxHeight: '250px', overflowY: 'auto' }}>
            <table className="table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Quantity Received</th>
                </tr>
              </thead>
              <tbody>
                {selectedGRN.items?.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td>{item.description}</td>
                    <td style={{ fontWeight: '600' }}>{item.quantity_received}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="chart-container" style={{ alignSelf: 'start' }}>
          <h3 className="chart-title">Log New Goods Receipt (GRN)</h3>
          {error && (
            <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
              {success}
            </div>
          )}
          <form onSubmit={handleCreateGRN}>
            <div className="form-group">
              <label className="form-label">GRN Number</label>
              <input type="text" className="form-control" placeholder="e.g. GRN-2026-0001" value={grnNumber} onChange={(e) => setGrnNumber(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Link to Purchase Order</label>
              <select className="form-control" value={poId} onChange={handlePOChange} required>
                <option value="">Select Purchase Order...</option>
                {purchaseOrders.map((p) => (
                  <option key={p.id} value={p.id}>{p.po_number}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="form-label" style={{ marginBottom: 0 }}>Items Received</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddItemRow}>+ Add Item</button>
              </div>

              <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '0.25rem' }}>
                {items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Item Description" 
                      value={item.description} 
                      onChange={(e) => handleItemFieldChange(idx, 'description', e.target.value)} 
                      style={{ flex: 2 }} 
                      required 
                    />
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="Qty Received" 
                      value={item.quantity_received} 
                      onChange={(e) => handleItemFieldChange(idx, 'quantity_received', e.target.value)} 
                      style={{ flex: 1 }} 
                      min="1" 
                      required 
                    />
                    {items.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => handleRemoveItemRow(idx)} 
                        style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '1.25rem', cursor: 'pointer' }}
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Log Goods Receipt</button>
          </form>
        </div>
      )}
    </div>
  );
}

// Helper function to parse basic Markdown (Headers, Bold, Tables) from Mistral OCR
function renderMarkdown(md) {
  if (!md) return '';
  
  // 1. Escape HTML first to prevent XSS
  let html = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. Parse headers
  html = html.replace(/^### (.*?)$/gm, '<h5 style="font-weight: 700; margin-top: 0.75rem; margin-bottom: 0.25rem; font-size: 0.85rem; color: #475569;">$1</h5>');
  html = html.replace(/^## (.*?)$/gm, '<h4 style="font-weight: 700; margin-top: 1rem; margin-bottom: 0.5rem; font-size: 0.95rem; color: var(--primary); border-bottom: 1px solid var(--border); padding-bottom: 0.25rem;">$1</h4>');
  html = html.replace(/^# (.*?)$/gm, '<h3 style="font-weight: 800; margin-top: 1.25rem; margin-bottom: 0.75rem; font-size: 1.1rem; color: var(--primary); border-bottom: 2px solid var(--primary); padding-bottom: 0.35rem;">$1</h3>');

  // 3. Parse bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // 4. Parse Tables
  const lines = html.split('\n');
  let inTable = false;
  let tableRows = [];
  let parsedLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      
      // Skip separator rows like | --- | --- |
      if (line.match(/^\|[\s\-\|]+$/)) {
        continue;
      }

      // Extract cells
      const cells = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      tableRows.push(cells);
    } else {
      if (inTable) {
        // Output the table
        let tableHtml = '<div style="margin: 1rem 0; overflow-x: auto; border: 1px solid var(--border); border-radius: 8px;"><table class="table" style="font-size: 0.75rem; border-collapse: collapse; width: 100%; margin: 0;">';
        tableRows.forEach((row, rowIdx) => {
          tableHtml += `<tr style="${rowIdx === 0 ? 'background-color: #f8fafc; font-weight: 700; border-bottom: 2px solid var(--border);' : 'border-bottom: 1px solid var(--border);'}">`;
          row.forEach(cell => {
            const cellTag = rowIdx === 0 ? 'th' : 'td';
            tableHtml += `<${cellTag} style="padding: 0.5rem; text-align: left; border-right: 1px solid var(--border);">${cell}</${cellTag}>`;
          });
          tableHtml += '</tr>';
        });
        tableHtml += '</table></div>';
        parsedLines.push(tableHtml);
        inTable = false;
        tableRows = [];
      }
      
      // Standard line
      if (line) {
        parsedLines.push(`<div style="margin-bottom: 0.4rem; line-height: 1.5; font-size: 0.8rem;">${line}</div>`);
      } else {
        parsedLines.push('<div style="height: 0.5rem;"></div>');
      }
    }
  }

  // Handle table if text ends inside a table
  if (inTable && tableRows.length > 0) {
    let tableHtml = '<div style="margin: 1rem 0; overflow-x: auto; border: 1px solid var(--border); border-radius: 8px;"><table class="table" style="font-size: 0.75rem; border-collapse: collapse; width: 100%; margin: 0;">';
    tableRows.forEach((row, rowIdx) => {
      tableHtml += `<tr style="${rowIdx === 0 ? 'background-color: #f8fafc; font-weight: 700; border-bottom: 2px solid var(--border);' : 'border-bottom: 1px solid var(--border);'}">`;
      row.forEach(cell => {
        const cellTag = rowIdx === 0 ? 'th' : 'td';
        tableHtml += `<${cellTag} style="padding: 0.5rem; text-align: left; border-right: 1px solid var(--border);">${cell}</${cellTag}>`;
      });
      tableHtml += '</tr>';
    });
    tableHtml += '</table></div>';
    parsedLines.push(tableHtml);
  }

  return parsedLines.join('\n');
}

// ----------------------------------------------------
// INVOICE 1 TAB COMPONENT (MISTRAL OCR & LANGCHAIN)
// ----------------------------------------------------
function Invoice1Tab({ user }) {
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approvals, setApprovals] = useState([]);
  const [comments, setComments] = useState('');

  // Upload Modes: 'single', 'bulk', 'email'
  const [uploadMode, setUploadMode] = useState('single');
  const [isDragging, setIsDragging] = useState(false);

  // Single Invoice Form
  const [formVendor, setFormVendor] = useState('');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('');
  const [formInvoiceDate, setFormInvoiceDate] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formFile, setFormFile] = useState(null);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);

  // Bulk Invoice Form
  const [bulkVendor, setBulkVendor] = useState('');
  const [bulkFiles, setBulkFiles] = useState([]);
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const bulkFileInputRef = useRef(null);

  // Email Ingestion Simulator
  const [emailSender, setEmailSender] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailFile, setEmailFile] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [emailSuccess, setEmailSuccess] = useState('');
  const emailFileInputRef = useRef(null);

  useEffect(() => {
    fetchInvoices();
    fetchVendors();
    fetchPendingApprovals();
  }, []);

  useEffect(() => {
    let intervalId;

    const hasTransitioning = invoices.some(
      (inv) =>
        inv.ocr_status === 'PROCESSING' ||
        inv.ocr_status === 'PENDING' ||
        inv.validation_status === 'PENDING' ||
        inv.matching_status === 'PENDING'
    );

    if (
      hasTransitioning ||
      (selectedInvoice &&
        (selectedInvoice.ocr_status === 'PROCESSING' ||
          selectedInvoice.ocr_status === 'PENDING' ||
          selectedInvoice.validation_status === 'PENDING' ||
          selectedInvoice.matching_status === 'PENDING'))
    ) {
      intervalId = setInterval(async () => {
        try {
          const res = await axios.get(`${API_BASE}/invoice_1_invoices/`);
          setInvoices(res.data);
          fetchPendingApprovals();
          
          if (selectedInvoice) {
            const currentSelected = res.data.find(inv => inv.id === selectedInvoice.id);
            if (currentSelected) {
              setSelectedInvoice(currentSelected);
            }
          }
        } catch (err) {
          console.error("Polling error", err);
        }
      }, 2000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [invoices, selectedInvoice]);

  const fetchInvoices = async () => {
    try {
      const res = await axios.get(`${API_BASE}/invoice_1_invoices/`);
      setInvoices(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await axios.get(`${API_BASE}/vendors/`);
      setVendors(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPendingApprovals = async () => {
    try {
      const res = await axios.get(`${API_BASE}/invoice_1_approvals/pending/`);
      setApprovals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprovalAction = async (id, action) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_approvals/${id}/action/`, {
        action,
        comments
      });
      setComments('');
      fetchPendingApprovals();
      fetchInvoices();
      if (selectedInvoice) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${selectedInvoice.id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Action failed');
    }
  };

  // Drag & Drop event handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDropSingle = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFormFile(e.dataTransfer.files[0]);
    }
  };

  const handleDropBulk = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = Array.from(e.dataTransfer.files);
      setBulkFiles((prev) => [...prev, ...dropped]);
    }
  };

  const handleDropEmail = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setEmailFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formFile) {
      setFormError('Please select or drag an invoice file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('invoice_file', formFile);

    try {
      await axios.post(`${API_BASE}/invoice_1_invoices/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setFormFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setFormError(errorMsg);
      } else {
        setFormError(err.response?.data?.error || 'Failed to upload invoice.');
      }
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccess('');

    if (!bulkVendor) {
      setBulkError('Vendor selection is required.');
      return;
    }
    if (bulkFiles.length === 0) {
      setBulkError('At least one file must be selected for bulk upload.');
      return;
    }

    const formData = new FormData();
    formData.append('vendor', bulkVendor);
    bulkFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const res = await axios.post(`${API_BASE}/invoice_1_invoices/bulk-upload/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setBulkSuccess(`Successfully uploaded ${res.data.uploaded_count} invoices.`);
      if (res.data.invalid_files && res.data.invalid_files.length > 0) {
        setBulkError(`Skipped invalid files: ${res.data.invalid_files.join(', ')}`);
      }
      setBulkFiles([]);
      setBulkVendor('');
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setBulkError(errorMsg);
      } else {
        setBulkError(err.response?.data?.error || 'Failed to execute bulk upload.');
      }
    }
  };

  const handleEmailIngestion = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');

    if (!emailSender || !emailSubject || !emailFile) {
      setEmailError('Sender email, subject, and file attachment are required.');
      return;
    }

    const formData = new FormData();
    formData.append('sender', emailSender);
    formData.append('subject', emailSubject);
    formData.append('file', emailFile);

    try {
      const res = await axios.post(`${API_BASE}/invoice_1_invoices/email-ingestion/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setEmailSuccess(`Simulation success! Invoice ${res.data.invoice_number} created from email.`);
      setEmailSender('');
      setEmailSubject('');
      setEmailFile(null);
      if (emailFileInputRef.current) emailFileInputRef.current.value = '';
      fetchInvoices();
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        const errorMsg = Object.entries(errors)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
          .join('; ');
        setEmailError(errorMsg);
      } else {
        setEmailError(err.response?.data?.error || 'Failed to simulate email ingestion.');
      }
    }
  };

  const triggerOCR = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_invoices/${id}/process-ocr/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      alert('OCR error: ' + (err.response?.data?.error || 'OCR Extraction failed. Check Mistral settings.'));
    }
  };

  const triggerValidation = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_invoices/${id}/validate/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerTwoWayMatch = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_invoices/${id}/two-way-match/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerThreeWayMatch = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_invoices/${id}/three-way-match/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerWorkflow = async (id) => {
    try {
      await axios.post(`${API_BASE}/invoice_1_approvals/trigger-approval/${id}/`);
      fetchInvoices();
      if (selectedInvoice && selectedInvoice.id === id) {
        const details = await axios.get(`${API_BASE}/invoice_1_invoices/${id}/`);
        setSelectedInvoice(details.data);
      }
      fetchPendingApprovals();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: selectedInvoice ? '1fr 0.8fr 0.8fr' : '1fr', gap: '1.5rem' }}>
        
        {/* List and form */}
        <div>
          {/* Upload Form Tabs */}
          {(user.role === 'AP_EXECUTIVE' || user.role === 'ADMIN') && (
            <div className="chart-container" style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', marginBottom: '1.25rem', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className={`btn ${uploadMode === 'single' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setUploadMode('single')}
                  >
                    Single Upload
                  </button>
                  <button
                    type="button"
                    className={`btn ${uploadMode === 'bulk' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setUploadMode('bulk')}
                  >
                    Bulk Upload
                  </button>
                  <button
                    type="button"
                    className={`btn ${uploadMode === 'email' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                    onClick={() => setUploadMode('email')}
                  >
                    Email Ingestion
                  </button>
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', backgroundColor: '#f8fafc', padding: '0.35rem 0.65rem', borderRadius: '6px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span>Total Cost:</span>
                  <span style={{ color: 'var(--success)' }}>
                    ${invoices.reduce((acc, inv) => acc + floatVal(inv.total_cost), 0).toFixed(5)}
                  </span>
                </div>
              </div>

              {uploadMode === 'single' && (
                <div>
                  <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                    <UploadCloud size={20} />
                    <span>Upload Single Invoice (Mistral OCR)</span>
                  </h3>
                  {formError && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                      {formError}
                    </div>
                  )}
                  <form onSubmit={handleUpload}>
                    <div className="form-group">
                      <label className="form-label">Drag & Drop File</label>
                      <div
                        className="dropzone"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDropSingle}
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                          backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                          borderStyle: 'dashed',
                          borderWidth: '2px',
                          padding: '1.5rem',
                          borderRadius: '8px',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                        {formFile ? (
                          <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
                            Selected: {formFile.name} ({(formFile.size / 1024).toFixed(1)} KB)
                          </p>
                        ) : (
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Drag & drop file here, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                          </p>
                        )}
                        <input
                          type="file"
                          ref={fileInputRef}
                          style={{ display: 'none' }}
                          onChange={(e) => setFormFile(e.target.files[0])}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      <Plus size={16} />
                      Upload Invoice
                    </button>
                  </form>
                </div>
              )}

              {uploadMode === 'bulk' && (
                <div>
                  <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                    <UploadCloud size={20} />
                    <span>Bulk Invoice Ingestion (Mistral OCR)</span>
                  </h3>
                  {bulkError && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                      {bulkError}
                    </div>
                  )}
                  {bulkSuccess && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
                      {bulkSuccess}
                    </div>
                  )}
                  <form onSubmit={handleBulkUpload}>
                    <div className="form-group">
                      <label className="form-label">Vendor</label>
                      <select className="form-control" value={bulkVendor} onChange={(e) => setBulkVendor(e.target.value)}>
                        <option value="">Select Vendor...</option>
                        {vendors.map((v) => (
                          <option key={v.id} value={v.id}>{v.vendor_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Drag & Drop Files</label>
                      <div
                        className="dropzone"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDropBulk}
                        onClick={() => bulkFileInputRef.current?.click()}
                        style={{
                          borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                          backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                          borderStyle: 'dashed',
                          borderWidth: '2px',
                          padding: '1.5rem',
                          borderRadius: '8px',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Drag & drop multiple files, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                        </p>
                        <input
                          type="file"
                          multiple
                          ref={bulkFileInputRef}
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const selected = Array.from(e.target.files);
                            setBulkFiles((prev) => [...prev, ...selected]);
                          }}
                        />
                      </div>
                    </div>

                    {bulkFiles.length > 0 && (
                      <div style={{ marginBottom: '1.25rem' }}>
                        <p style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>Selected Files ({bulkFiles.length}):</p>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                          {bulkFiles.map((file, idx) => (
                            <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0.5rem', backgroundColor: '#f1f5f9', borderRadius: '6px', marginBottom: '0.25rem', fontSize: '0.8rem' }}>
                              <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '300px' }}>{file.name}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>({(file.size / 1024).toFixed(1)} KB)</span>
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setBulkFiles((prev) => prev.filter((_, i) => i !== idx));
                                  }}
                                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                                >
                                  &times;
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      Upload Bulk Invoices
                    </button>
                  </form>
                </div>
              )}

              {uploadMode === 'email' && (
                <div>
                  <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1rem' }}>
                    <UploadCloud size={20} />
                    <span>Email Ingestion Simulator (Mistral OCR)</span>
                  </h3>
                  {emailError && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                      {emailError}
                    </div>
                  )}
                  {emailSuccess && (
                    <div style={{ padding: '0.75rem', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#10b981', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem', fontWeight: '500' }}>
                      {emailSuccess}
                    </div>
                  )}
                  <form onSubmit={handleEmailIngestion}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label className="form-label">Sender Email</label>
                        <input
                          type="email"
                          className="form-control"
                          placeholder="e.g. billing@acme.com"
                          value={emailSender}
                          onChange={(e) => setEmailSender(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                        <label className="form-label">Subject</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Invoice #INV-8827"
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Attachment</label>
                      <div
                        className="dropzone"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDropEmail}
                        onClick={() => emailFileInputRef.current?.click()}
                        style={{
                          borderColor: isDragging ? 'var(--primary)' : 'var(--border)',
                          backgroundColor: isDragging ? 'rgba(99, 102, 241, 0.04)' : '#f8fafc',
                          borderStyle: 'dashed',
                          borderWidth: '2px',
                          padding: '1.5rem',
                          borderRadius: '8px',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <UploadCloud size={32} style={{ color: isDragging ? 'var(--primary)' : 'var(--text-muted)', margin: '0 auto' }} />
                        {emailFile ? (
                          <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>
                            Attachment: {emailFile.name} ({(emailFile.size / 1024).toFixed(1)} KB)
                          </p>
                        ) : (
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Drag & drop attachment here, or <span style={{ color: 'var(--primary)', fontWeight: '600' }}>browse</span>
                          </p>
                        )}
                        <input
                          type="file"
                          ref={emailFileInputRef}
                          style={{ display: 'none' }}
                          onChange={(e) => setEmailFile(e.target.files[0])}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      Simulate Email Ingest
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Invoice list */}
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th>OCR Status</th>
                  <th>Validation</th>
                  <th>Matching</th>
                  <th>Workflow</th>
                  <th>OCR Pages</th>
                  <th>OCR Cost</th>
                  <th>Input Tokens</th>
                  <th>Output Tokens</th>
                  <th>Total Tokens</th>
                  <th>AI Cost</th>
                  <th>Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="14" style={{ textAlign: 'center' }}>Loading invoices...</td>
                  </tr>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan="14" style={{ textAlign: 'center', color: '#64748b' }}>No invoices uploaded yet.</td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr key={inv.id} style={{ cursor: 'pointer', backgroundColor: selectedInvoice?.id === inv.id ? '#f1f5f9' : 'transparent' }} onClick={() => setSelectedInvoice(inv)}>
                      <td style={{ fontWeight: '600' }}>{inv.invoice_number}</td>
                      <td>{inv.vendor_name || `Vendor #${inv.vendor}`}</td>
                      <td>${floatVal(inv.amount).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${inv.ocr_status === 'COMPLETED' ? 'badge-success' : inv.ocr_status === 'FAILED' ? 'badge-danger' : 'badge-warning'}`}>
                          {inv.ocr_status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${inv.validation_status === 'PASSED' ? 'badge-success' : inv.validation_status === 'FAILED' ? 'badge-danger' : 'badge-info'}`}>
                          {inv.validation_status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${inv.matching_status === 'MATCHED' ? 'badge-success' : inv.matching_status === 'FAILED' ? 'badge-danger' : 'badge-info'}`}>
                          {inv.matching_status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${inv.status === 'PAID' ? 'badge-success' : inv.status === 'APPROVED' ? 'badge-info' : inv.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{inv.ocr_pages_processed ?? ''}</td>
                      <td>{inv.ocr_cost !== null && inv.ocr_cost !== undefined ? `$${floatVal(inv.ocr_cost).toFixed(4)}` : ''}</td>
                      <td style={{ textAlign: 'right' }}>{inv.ai_input_tokens ?? ''}</td>
                      <td style={{ textAlign: 'right' }}>{inv.ai_output_tokens ?? ''}</td>
                      <td style={{ textAlign: 'right' }}>{inv.ai_total_tokens ?? ''}</td>
                      <td>{inv.ai_cost !== null && inv.ai_cost !== undefined ? `$${floatVal(inv.ai_cost).toFixed(5)}` : ''}</td>
                      <td>{inv.total_cost !== null && inv.total_cost !== undefined ? `$${floatVal(inv.total_cost).toFixed(5)}` : ''}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Slide-out details view */}
        {selectedInvoice && (
          <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '3px solid var(--primary)', alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Invoice {selectedInvoice.invoice_number}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedInvoice(null)}>Close</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div><strong style={{ color: '#64748b' }}>Date:</strong> {selectedInvoice.invoice_date}</div>
              <div><strong style={{ color: '#64748b' }}>Amount:</strong> ${floatVal(selectedInvoice.amount).toFixed(2)}</div>
              <div><strong style={{ color: '#64748b' }}>OCR Status:</strong> {selectedInvoice.ocr_status}</div>
              <div><strong style={{ color: '#64748b' }}>Workflow:</strong> {selectedInvoice.status}</div>
            </div>

            {selectedInvoice.ocr_pages_processed !== null && selectedInvoice.ocr_pages_processed !== undefined && (
              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: '700', color: '#475569', borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', marginBottom: '0.25rem' }}>Mistral API Usage Metrics</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '0.4rem' }}>
                  <div><strong>OCR Pages:</strong> {selectedInvoice.ocr_pages_processed}</div>
                  <div><strong>OCR Cost:</strong> ${floatVal(selectedInvoice.ocr_cost).toFixed(4)}</div>
                  <div><strong>Input Tokens:</strong> {selectedInvoice.ai_input_tokens}</div>
                  <div><strong>Output Tokens:</strong> {selectedInvoice.ai_output_tokens}</div>
                  <div><strong>Total Tokens:</strong> {selectedInvoice.ai_total_tokens}</div>
                  <div><strong>AI Cost:</strong> ${floatVal(selectedInvoice.ai_cost).toFixed(5)}</div>
                  <div><strong>Total Cost:</strong> ${floatVal(selectedInvoice.total_cost).toFixed(5)}</div>
                </div>
              </div>
            )}

            {/* Action Center - Simplified to Live Checklist and Approval Preview */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.75rem' }}>Pipeline Status</div>
              
              {/* Pipeline Status Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
                {/* OCR Step */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                  {selectedInvoice.ocr_status === 'COMPLETED' ? (
                    <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                  ) : selectedInvoice.ocr_status === 'FAILED' ? (
                    <XCircle size={16} style={{ color: 'var(--danger)' }} />
                  ) : selectedInvoice.ocr_status === 'PROCESSING' ? (
                    <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                  ) : (
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                  )}
                  <span>
                    OCR Extraction: {' '}
                    <strong style={{ color: selectedInvoice.ocr_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.ocr_status === 'COMPLETED' ? 'var(--success)' : 'inherit' }}>
                      {selectedInvoice.ocr_status === 'PROCESSING' ? 'Working...' : selectedInvoice.ocr_status}
                    </strong>
                  </span>
                </div>

                {/* Validation Step */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                  {selectedInvoice.validation_status === 'PASSED' ? (
                    <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                  ) : selectedInvoice.validation_status === 'FAILED' ? (
                    <XCircle size={16} style={{ color: 'var(--danger)' }} />
                  ) : (selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? (
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                  ) : (
                    <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                  )}
                  <span>
                    Compliance Validation: {' '}
                    <strong style={{ color: selectedInvoice.validation_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.validation_status === 'PASSED' ? 'var(--success)' : 'inherit' }}>
                      {selectedInvoice.validation_status === 'PENDING' ? (
                        (selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? 'Waiting for OCR...' : 'Checking Compliance...'
                      ) : selectedInvoice.validation_status}
                    </strong>
                  </span>
                </div>

                {/* Matching Step */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                  {selectedInvoice.matching_status === 'MATCHED' ? (
                    <CheckCircle size={16} style={{ color: 'var(--success)' }} />
                  ) : selectedInvoice.matching_status === 'FAILED' ? (
                    <XCircle size={16} style={{ color: 'var(--danger)' }} />
                  ) : (selectedInvoice.validation_status === 'PENDING' || selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? (
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'inline-block' }}></div>
                  ) : (
                    <div className="spinner-mini" style={{ marginRight: '2px' }}></div>
                  )}
                  <span>
                    PO & GRN Matching: {' '}
                    <strong style={{ color: selectedInvoice.matching_status === 'FAILED' ? 'var(--danger)' : selectedInvoice.matching_status === 'MATCHED' ? 'var(--success)' : 'inherit' }}>
                      {selectedInvoice.matching_status === 'PENDING' ? (
                        (selectedInvoice.validation_status === 'PENDING' || selectedInvoice.ocr_status === 'PROCESSING' || selectedInvoice.ocr_status === 'PENDING') ? 'Waiting for Validation...' : 'Matching PO/GRN...'
                      ) : selectedInvoice.matching_status}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Required Approvals preview */}
              {selectedInvoice.required_approvals && selectedInvoice.required_approvals.length > 0 && (
                <div style={{ padding: '0.75rem', backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '6px', marginBottom: '1rem', marginTop: '1rem' }}>
                  <div style={{ fontWeight: '600', color: '#166534', fontSize: '0.85rem' }}>
                    Requires {selectedInvoice.required_approvals.length} Approval{selectedInvoice.required_approvals.length > 1 ? 's' : ''}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#15803d', marginTop: '0.25rem', lineHeight: '1.4' }}>
                    {selectedInvoice.required_approvals.map(app => {
                      const roleLabels = {
                        'ADMIN': 'Admin',
                        'AP_EXECUTIVE': 'AP Executive',
                        'MANAGER': 'Manager',
                        'FINANCE_HEAD': 'Finance Head'
                      };
                      return `Level ${app.level}: ${roleLabels[app.role] || app.role}`;
                    }).join(' ➔ ')}
                  </div>
                </div>
              )}

              {/* Start Approvals Button */}
              {selectedInvoice.status === 'UPLOADED' && (
                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', justifyContent: 'center' }} 
                  onClick={() => triggerWorkflow(selectedInvoice.id)}
                  disabled={
                    selectedInvoice.ocr_status === 'PROCESSING' || 
                    selectedInvoice.ocr_status === 'PENDING' || 
                    selectedInvoice.validation_status === 'PENDING' || 
                    selectedInvoice.matching_status === 'PENDING'
                  }
                >
                  Start Approvals
                </button>
              )}
            </div>

            {/* Validation & Matching Warnings */}
            {(selectedInvoice.validation_errors?.length > 0 || selectedInvoice.matching_errors?.length > 0) && (
              <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px' }}>
                <h4 style={{ color: '#ef4444', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.5rem' }}>
                  <AlertTriangle size={15} />
                  <span>Exceptions Found</span>
                </h4>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.78rem', color: '#b91c1c', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {selectedInvoice.validation_errors?.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                  {selectedInvoice.matching_errors?.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* OCR extracted details */}
            <div className="detail-box" style={{ padding: '1.25rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.8rem' }}>
              <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '1rem', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                AI Extracted Fields (LangChain + Mistral)
              </div>
              {selectedInvoice.extracted_data ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Grid of core metadata */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Vendor</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#1e293b' }}>{selectedInvoice.extracted_data.vendor_name || 'N/A'}</span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>GSTIN</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '500', color: '#334155' }}><code>{selectedInvoice.extracted_data.vendor_gstin || 'N/A'}</code></span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>PO Ref</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--primary)' }}>{selectedInvoice.extracted_data.po_number || 'N/A'}</span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>GRN Ref</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#0ea5e9' }}>{selectedInvoice.extracted_data.grn_number || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Financial Totals Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Subtotal</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#334155' }}>
                        {selectedInvoice.extracted_data.subtotal ? `$${floatVal(selectedInvoice.extracted_data.subtotal).toLocaleString(undefined, {minimumFractionDigits: 2})}` : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Tax Amount</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#334155' }}>
                        {selectedInvoice.extracted_data.tax_amount ? `$${floatVal(selectedInvoice.extracted_data.tax_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}` : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' }}>Total Amount</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--success)' }}>
                        {selectedInvoice.extracted_data.amount ? `$${floatVal(selectedInvoice.extracted_data.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}` : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Line Items Table */}
                  <div>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#475569', fontWeight: '700', marginBottom: '0.5rem' }}>Line Items</span>
                    {selectedInvoice.extracted_data.line_items && selectedInvoice.extracted_data.line_items.length > 0 ? (
                      <div style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }}>
                              <th style={{ padding: '0.4rem 0.5rem' }}>Description</th>
                              <th style={{ padding: '0.4rem 0.5rem', width: '50px', textAlign: 'center' }}>Qty</th>
                              <th style={{ padding: '0.4rem 0.5rem', width: '80px', textAlign: 'right' }}>Price</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedInvoice.extracted_data.line_items.map((item, idx) => (
                              <tr key={idx} style={{ borderBottom: idx < selectedInvoice.extracted_data.line_items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                <td style={{ padding: '0.4rem 0.5rem', color: '#334155' }}>{item.description}</td>
                                <td style={{ padding: '0.4rem 0.5rem', color: '#64748b', textAlign: 'center' }}>{item.quantity}</td>
                                <td style={{ padding: '0.4rem 0.5rem', color: '#334155', textAlign: 'right', fontWeight: '500' }}>
                                  ${floatVal(item.unit_price).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>No line items extracted.</span>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ color: '#64748b', fontStyle: 'italic' }}>OCR extraction not run or failed. Run OCR to extract fields.</div>
              )}
            </div>
          </div>
        )}

        {/* Raw OCR Text View */}
        {selectedInvoice && (
          <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '3px solid var(--info)', alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} />
                <span>Mistral OCR Markdown Output</span>
              </h3>
            </div>
            <div 
              style={{ 
                backgroundColor: '#ffffff', 
                color: '#334155', 
                padding: '1.5rem', 
                borderRadius: '8px', 
                border: '1px solid var(--border)',
                minHeight: '200px',
                maxHeight: '600px', 
                overflowY: 'auto',
                boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.02)'
              }}
              dangerouslySetInnerHTML={{
                __html: selectedInvoice.raw_extracted_text 
                  ? renderMarkdown(selectedInvoice.raw_extracted_text) 
                  : `<span style="color: #64748b; font-style: italic;">No markdown OCR text available. Run OCR extraction first.</span>`
              }}
            />
          </div>
        )}
      </div>

      {/* Pending Approvals Table specifically for invoice_1 */}
      {approvals.length > 0 && (
        <div className="table-container" style={{ marginTop: '1.5rem' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', fontWeight: '600', backgroundColor: '#fdf2f8', color: '#db2777' }}>
            Invoice 1 Approvals Awaiting Review ({user.role?.replace('_', ' ')})
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                <th>Amount</th>
                <th>Required Role</th>
                <th>Requested Level</th>
                <th>Comments</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {approvals.map((app) => (
                <tr key={app.id}>
                  <td style={{ fontWeight: '600' }}>
                    <div>{app.invoice_number || `ID: ${app.invoice}`}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal' }}>
                      {app.vendor_name || 'Unknown Vendor'}
                    </div>
                  </td>
                  <td style={{ fontWeight: '600' }}>
                    ${floatVal(app.invoice_amount).toFixed(2)}
                  </td>
                  <td>
                    <span className="badge badge-info">{app.role}</span>
                  </td>
                  <td>{app.level}</td>
                  <td>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Add comments..."
                      onChange={(e) => setComments(e.target.value)}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleApprovalAction(app.id, 'APPROVE')}>
                        Approve
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleApprovalAction(app.id, 'REJECT')}>
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Helpers
function floatVal(v) {
  const f = parseFloat(v);
  return isNaN(f) ? 0 : f;
}

export default App;
