import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Reference from "./pages/Reference";
import Playground from "./pages/Playground";
import Errors from "./pages/Errors";

export default function App() {
  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reference" element={<Reference />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/errors" element={<Errors />} />
      </Routes>

      <footer className="border-t border-border mt-24 py-8 text-center text-xs text-gray-600">
        AutoMarket API · Design-First · RFC 7807 · OpenAPI 3.1
      </footer>
    </div>
  );
}
