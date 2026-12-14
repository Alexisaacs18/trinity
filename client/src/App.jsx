import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell.jsx";
import { ProsePage } from "./components/ProsePage.jsx";
import { Reading } from "./pages/Reading.jsx";
import { Request } from "./pages/Request.jsx";
import { Deposit } from "./pages/Deposit.jsx";
import { Admin } from "./pages/Admin.jsx";
import { NotFound } from "./pages/NotFound.jsx";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<ProsePage pageKey="home" />} />
          <Route path="about-astrology" element={<ProsePage pageKey="aboutAstrology" />} />
          <Route path="meet-trinity" element={<ProsePage pageKey="meetTrinity" />} />
          <Route path="readings/:slug" element={<Reading />} />
          <Route path="request" element={<Request />} />
          <Route path="request/deposit" element={<Deposit />} />
          <Route path="admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
