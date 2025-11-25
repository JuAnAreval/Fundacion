import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import FundacionesDashboard from "./pages/FundacionesDashboard.jsx";
import UsuariosDashboard from "./pages/UsuariosDashboard.jsx";
import FundacionDashboard from "./pages/FundacionDashboard.jsx";
import Solicitudes from "./pages/Solicitudes.jsx";
import Register from "./pages/Register.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Navbar from "./components/Navbar.jsx";
import { Outlet } from "react-router-dom";


function Layout() {
  return (
    <>
      <Navbar />
      <div className="p-6">
        <Outlet />
      </div>
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/fundaciones" element={<FundacionesDashboard />} />
        <Route path="/usuarios" element={<UsuariosDashboard />} />
        <Route path="/fundacion" element={<FundacionDashboard />} />
        <Route path="/solicitudes" element={<Solicitudes />} />
      </Route>
    </Routes>
  );
}

export default App;
