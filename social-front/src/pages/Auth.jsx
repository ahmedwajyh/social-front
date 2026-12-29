import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useToast } from "../components/Toast.jsx";
import {
  ActionButton, EmailField, Field, Form, OtpField, PasswordField, PasswordHint,
} from "../components/ui.jsx";

const savedEmail = () => localStorage.getItem("email") || "";
const post = (path, body) => request(path, { body, auth: false });

function GoogleButton() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const box = useRef(null);
  const { login } = useAuth();
  const toast = useToast();

  useEffect(() => {
    if (!clientId) return;
    const init = () => {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try { login(await post("/auth/google-login", { idToken: credential })); }
          catch (error) { toast(error.message, true); }
        },
      });
      if (box.current) window.google.accounts.id.renderButton(box.current, { theme: "outline" });
    };
    if (window.google) return init();
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = init;
    document.head.append(script);
  }, [clientId, login, toast]);

  return clientId ? <div ref={box} /> : null;
}

export function Login() {
  const { login } = useAuth();
  return (
    <div className="card">
      <h2>تسجيل الدخول</h2>
      <Form submit="دخول" onSubmit={async (data) => login(await post("/auth/login", data))}>
        <EmailField />
        <PasswordField />
      </Form>
      <p><Link to="/forgot">نسيت كلمة السر؟</Link> · <Link to="/verify">تأكيد الإيميل</Link></p>
      <GoogleButton />
    </div>
  );
}

export function Signup() {
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async (data) => {
    if (data.password !== data.cpassword) throw new Error("كلمتين السر مش زي بعض");
    if (data.age) data.age = Number(data.age); else delete data.age;
    if (!data.phone) delete data.phone;
    await post("/auth/signup", data);
    localStorage.setItem("email", data.email);
    toast("بعتنالك كود على الإيميل (صالح دقيقتين)");
    navigate("/verify");
  };

  return (
    <div className="card">
      <h2>حساب جديد</h2>
      <Form submit="سجّل" onSubmit={submit}>
        <Field label="الاسم الأول" name="fName" required minLength={2} maxLength={30} />
        <Field label="الاسم الأخير" name="lName" required minLength={2} maxLength={30} />
        <EmailField />
        <p className="muted">Gmail أو Outlook أو Hotmail أو Live أو Yahoo أو iCloud أو Proton بس.</p>
        <PasswordField />
        <PasswordField label="تأكيد كلمة السر" name="cpassword" />
        <PasswordHint />
        <Field label="السن (اختياري، من 20 لـ 80)" name="age" type="number" min={20} max={80} />
        <Field label="الموبايل (اختياري، 11 رقم)" name="phone" pattern="\d{11}" className="ltr" />
        <label>
          النوع
          <select name="gender">
            <option value="male">ذكر</option>
            <option value="female">أنثى</option>
          </select>
        </label>
      </Form>
    </div>
  );
}

export function Verify() {
  const navigate = useNavigate();
  const toast = useToast();
  const email = useRef(null);
  return (
    <div className="card">
      <h2>تأكيد الإيميل</h2>
      <Form
        submit="تأكيد"
        onSubmit={async (data) => {
          await post("/auth/verify-email", data);
          toast("تم التأكيد، سجّل دخول");
          navigate("/login");
        }}
        extra={
          <ActionButton
            onClick={async () => {
              const value = email.current.querySelector("input").value.trim();
              if (!value) throw new Error("اكتب الإيميل الأول");
              await post("/auth/resend-otp", { email: value });
              toast("اتبعت كود جديد");
            }}
          >
            ابعت كود جديد
          </ActionButton>
        }
      >
        <div ref={email}><EmailField defaultValue={savedEmail()} /></div>
        <OtpField />
      </Form>
    </div>
  );
}

export function Forgot() {
  const navigate = useNavigate();
  return (
    <div className="card">
      <h2>نسيت كلمة السر</h2>
      <Form
        submit="ابعت الكود"
        onSubmit={async (data) => {
          await post("/auth/forget-password", data);
          localStorage.setItem("email", data.email);
          navigate("/reset");
        }}
      >
        <EmailField />
      </Form>
    </div>
  );
}

export function Reset() {
  const navigate = useNavigate();
  const toast = useToast();
  return (
    <div className="card">
      <h2>كلمة سر جديدة</h2>
      <Form
        submit="غيّر"
        onSubmit={async (data) => {
          await post("/auth/reset-password", data);
          toast("اتغيرت");
          navigate("/login");
        }}
      >
        <EmailField defaultValue={savedEmail()} />
        <OtpField />
        <PasswordField label="كلمة السر الجديدة" name="newPassword" />
        <PasswordHint />
      </Form>
    </div>
  );
}
