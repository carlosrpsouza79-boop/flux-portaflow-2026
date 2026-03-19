import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404: rota não encontrada:", location.pathname);
  }, [location.pathname]);

  return (
    <div
      className="flex min-h-screen items-center justify-center"
      style={{ background: "#07080F" }}
    >
      <div className="text-center space-y-6">
        <img src="/favicon-192x192.png" alt="Flux Tecnologia" className="mx-auto h-20 w-20" />
        <div>
          <h1 className="text-6xl font-bold" style={{ color: "#0055FF" }}>404</h1>
          <p className="mt-2 text-xl" style={{ color: "#8899BB" }}>Página não encontrada</p>
        </div>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-2.5 rounded-lg font-medium text-white transition-opacity hover:opacity-80"
          style={{ background: "#0055FF" }}
        >
          ← Voltar ao Dashboard RMS
        </button>
        <p className="text-sm" style={{ color: "#445566" }}>Flux Tecnologia · Sistema RMS</p>
      </div>
    </div>
  );
};

export default NotFound;
