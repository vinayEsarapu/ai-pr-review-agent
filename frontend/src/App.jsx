
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import ReviewHistoryPage from './pages/ReviewHistoryPage';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ReviewResults from './pages/ReviewResults';
import ReviewDetails from './pages/ReviewDetails';
function Layout() {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
        <Route path="/review-details/:id" element={<ReviewDetails />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-review" element={<h1>New Review Request</h1>} />
          <Route path="/pull-requests" element={<h1>Pull Requests</h1>} />
          <Route path="/review-history" element={<ReviewHistoryPage />}/>
          <Route path="/review-results" element={<ReviewResults />} />
          <Route path="/settings" element={<h1>Settings</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
