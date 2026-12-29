import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ToastProvider } from "./components/Toast.jsx";
import { AuthProvider } from "./auth.jsx";
import "./styles.css";

// من غير StrictMode: بيشغّل الـ effects مرتين وقت التطوير، والباك اند بيسمح بـ 40 طلب بس كل 10 دقايق
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);
