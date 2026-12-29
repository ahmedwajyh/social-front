import { useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useLoad } from "../hooks.js";
import { useToast } from "../components/Toast.jsx";
import { ActionButton, Avatar, Field, Form, Status, UserRow } from "../components/ui.jsx";
import { fullName } from "../utils.js";

export function Search() {
  const [result, setResult] = useState(null);
  const suggestions = useLoad(() => request("/users/suggestions"));

  const search = async (q, page = 1) => {
    const data = await request(`/users/search?q=${encodeURIComponent(q)}&page=${page}&limit=20`);
    setResult((old) => ({
      q,
      page,
      pages: data.pagination.pages,
      users: page === 1 ? data.users : [...old.users, ...data.users],
    }));
  };

  return (
    <>
      <div className="card">
        <Form submit="بحث" onSubmit={({ q }) => search(q)}>
          <Field label="دوّر بالاسم أو الإيميل" name="q" required maxLength={80} />
        </Form>
      </div>
      {result ? (
        <>
          {result.users.map((u) => <UserRow key={u._id} user={u} />)}
          {!result.users.length && <p className="muted">مفيش نتايج</p>}
          {result.page < result.pages && (
            <ActionButton onClick={() => search(result.q, result.page + 1)}>المزيد</ActionButton>
          )}
        </>
      ) : !suggestions.data ? <Status {...suggestions} /> : (
        <>
          <h3>ناس ممكن تعرفهم</h3>
          {suggestions.data.map((u) => <UserRow key={u._id} user={u} />)}
        </>
      )}
    </>
  );
}

function UserProfile({ id }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const { data: user, error, reload } = useLoad(() => request(`/users/${id}`), id);
  if (!user) return <Status error={error} reload={reload} />;

  const follow = async () => {
    const { status } = await request(`/users/${id}/follow`, { method: "POST" });
    if (status === "following") return reload();
    setPending(true);
    toast("طلب المتابعة اتبعت");
  };
  const unfollow = async () => {
    await request(`/users/${id}/follow`, { method: "DELETE" });
    setPending(false);
    await reload();
  };

  return (
    <div className="card">
      <div className="row">
        <Avatar user={user} />
        <h2 className="grow">{fullName(user)}</h2>
      </div>
      {user.contentHidden
        ? <p className="muted">🔒 الحساب خاص</p>
        : <p className="content" dir="auto">{user.bio}</p>}
      <p className="muted">{user.followersCount} متابِع · بيتابع {user.followingCount}</p>
      {user.isFollowing || pending ? (
        <ActionButton onClick={unfollow}>{pending ? "إلغاء الطلب" : "إلغاء المتابعة"}</ActionButton>
      ) : (
        <ActionButton className="primary" onClick={follow}>متابعة</ActionButton>
      )}
    </div>
  );
}

export function User() {
  const { id } = useParams();
  const { me } = useAuth();
  if (id === me._id) return <Navigate to="/profile" replace />;
  return <UserProfile key={id} id={id} />;
}
