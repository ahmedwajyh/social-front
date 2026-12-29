import { Navigate, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { Status } from "./components/ui.jsx";
import { Forgot, Login, Reset, Signup, Verify } from "./pages/Auth.jsx";
import { Feed, SinglePost } from "./pages/Feed.jsx";
import { Search, User } from "./pages/People.jsx";
import Profile from "./pages/Profile.jsx";
import Notifications from "./pages/Notifications.jsx";
import Files from "./pages/Files.jsx";

function Nav() {
  const { loggedIn, unread } = useAuth();
  return (
    <header>
      <nav className="bar">
        <span className="brand">Social App</span>
        {loggedIn ? (
          <>
            <NavLink to="/" end>الرئيسية</NavLink>
            <NavLink to="/search">بحث</NavLink>
            <NavLink to="/notifications">الإشعارات{unread > 0 && ` (${unread})`}</NavLink>
            <NavLink to="/files">ملفاتي</NavLink>
            <NavLink to="/profile">حسابي</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/login">دخول</NavLink>
            <NavLink to="/signup">حساب جديد</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

function Private() {
  const { loggedIn, me, error, refreshMe, logout } = useAuth();
  if (!loggedIn) return <Navigate to="/login" replace />;
  if (me) return <Outlet />;
  return (
    <>
      <Status error={error} reload={refreshMe} />
      {error && <button onClick={logout}>تسجيل خروج</button>}
    </>
  );
}

function GuestOnly() {
  return useAuth().loggedIn ? <Navigate to="/" replace /> : <Outlet />;
}

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>
          <Route path="/verify" element={<Verify />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/reset" element={<Reset />} />
          <Route element={<Private />}>
            <Route path="/" element={<Feed />} />
            <Route path="/posts/:id" element={<SinglePost />} />
            <Route path="/search" element={<Search />} />
            <Route path="/users/:id" element={<User />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/files" element={<Files />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
