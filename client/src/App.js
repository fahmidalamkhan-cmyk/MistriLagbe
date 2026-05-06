import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import Home from './pages/Home';
import About from './pages/About';

// Customer pages
import Login from './pages/customer/Login';
import Register from './pages/customer/Register';
import Dashboard from './pages/customer/Dashboard';
import PostJob from './pages/customer/PostJob';
import BrowseWorkers from './pages/customer/BrowseWorkers';
import SendRequest from './pages/customer/SendRequest';
import PricingTrends from './pages/customer/PricingTrends';
import CustomerNotifications from './pages/customer/CustomerNotifications';
import ViewWorkerProfile from './pages/customer/ViewWorkerProfile';
import MyJobs from './pages/customer/MyJobs';
import RecommendedWorkers from './pages/customer/RecommendedWorkers';
import CompareWorkers from './pages/customer/CompareWorkers';
import BrowseContractors from './pages/customer/BrowseContractors';
import ViewContractorProfile from './pages/customer/ViewContractorProfile';

// Worker pages
import ViewJobs from './pages/worker/ViewJobs';
import JobDetails from './pages/worker/JobDetails';
import UpdateAvailability from './pages/worker/UpdateAvailability';
import JobHistory from './pages/worker/JobHistory';
import CurrentJobs from './pages/worker/CurrentJobs';
import SetProfile from './pages/worker/SetProfile';
import WorkerInbox from './pages/worker/WorkerInbox';

// Contractor pages
import ManageWorkers from './pages/contractor/ManageWorkers';
import ViewRequests from './pages/contractor/ViewRequests';
import AssignWorker from './pages/contractor/AssignWorker';
import DemandOverview from './pages/contractor/DemandOverview';

// Admin pages
import ViewUsers from './pages/admin/ViewUsers';
import MonitorJobs from './pages/admin/MonitorJobs';
import Reports from './pages/admin/Reports';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>

        {/* Default Route */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />

        {/* Customer Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/post-job" element={<PostJob />} />
        <Route path="/browse-workers" element={<BrowseWorkers />} />
        <Route path="/send-request" element={<SendRequest />} />
        <Route path="/pricing-trends" element={<PricingTrends />} />
        <Route path="/notifications" element={<CustomerNotifications />} />
        <Route path="/worker-profile/:id" element={<ViewWorkerProfile />} />
        <Route path="/my-jobs" element={<MyJobs />} />
        <Route path="/recommended/:jobId" element={<RecommendedWorkers />} />
        <Route path="/compare-workers" element={<CompareWorkers />} />
        <Route path="/browse-contractors" element={<BrowseContractors />} />
        <Route path="/contractor-profile/:id" element={<ViewContractorProfile />} />

        {/* Worker Routes */}
        <Route path="/set-profile" element={<SetProfile />} />
        <Route path="/worker-inbox" element={<WorkerInbox />} />
        <Route path="/view-jobs" element={<ViewJobs />} />
        <Route path="/job-details/:id" element={<JobDetails />} />
        <Route path="/update-availability" element={<UpdateAvailability />} />
        <Route path="/job-history" element={<JobHistory />} />
        <Route path="/current-jobs" element={<CurrentJobs />} />

        {/* Contractor Routes */}
        <Route path="/manage-workers" element={<ManageWorkers />} />
        <Route path="/view-requests" element={<ViewRequests />} />
        <Route path="/assign-worker" element={<AssignWorker />} />
        <Route path="/demand-overview" element={<DemandOverview />} />

        {/* Admin Routes */}
        <Route path="/view-users" element={<ViewUsers />} />
        <Route path="/monitor-jobs" element={<MonitorJobs />} />
        <Route path="/reports" element={<Reports />} />

      </Routes>
    </Router>
  );
}

export default App;