import { useNavigate } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useLoad } from "../hooks.js";
import { ActionButton, Avatar, Status } from "../components/ui.jsx";
import { formatDate, fullName, notificationText } from "../utils.js";

export default function Notifications() {
  const navigate = useNavigate();
  const { setUnread } = useAuth();
  const { data, error, reload } = useLoad(async () => {
    const result = await request("/notifications?page=1&limit=30");
    setUnread(result.unread);
    return result;
  });
  if (!data) return <Status error={error} reload={reload} />;

  const act = async (path, method) => {
    await request(path, { method });
    await reload();
  };

  const open = async (n) => {
    if (!n.is_read) {
      await request(`/notifications/${n._id}/seen`, { method: "PATCH" });
      setUnread((count) => Math.max(0, count - 1));
    }
    if (n.type === "follow_request") navigate("/profile");
    else if (n.type === "follow") navigate(`/users/${n.sender_id?._id}`);
    // إشعار الرد فيه رقم الكومنت بس، من غير رقم البوست
    else if (n.type === "reply") await reload();
    else navigate(`/posts/${n.target_id}`);
  };

  return (
    <>
      <div className="card row">
        <h3 className="grow">غير مقروء: {data.unread}</h3>
        <ActionButton onClick={() => act("/notifications/seen-all", "PATCH")}>علّم الكل مقروء</ActionButton>
        <ActionButton className="danger" confirmText="تمسح كل الإشعارات؟" onClick={() => act("/notifications", "DELETE")}>
          امسح الكل
        </ActionButton>
      </div>
      {data.notifications.map((n) => (
        <div className="card row" key={n._id}>
          <Avatar user={n.sender_id} />
          <div className="grow">
            <div>{!n.is_read && "🔵 "}<b>{fullName(n.sender_id)}</b> {notificationText[n.type]}</div>
            <div className="muted">{formatDate(n.created_at)}</div>
          </div>
          <ActionButton onClick={() => open(n)}>افتح</ActionButton>
          <ActionButton className="danger" onClick={() => act(`/notifications/${n._id}`, "DELETE")}>مسح</ActionButton>
        </div>
      ))}
      {!data.notifications.length && <p className="muted">مفيش إشعارات</p>}
    </>
  );
}
