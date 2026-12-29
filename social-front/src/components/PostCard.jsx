import { useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import { formatDate, fullName } from "../utils.js";
import { ActionButton, Avatar, Form } from "./ui.jsx";
import CommentList from "./Comments.jsx";

export default function PostCard({ initialPost, onDeleted }) {
  const { me } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [editing, setEditing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const mine = post.author?._id === me._id;
  const liked = post.likes.includes(me._id);

  const toggleLike = async () => {
    await request(`/posts/${post._id}/like`, { method: liked ? "DELETE" : "POST" });
    setPost((p) => ({
      ...p,
      likes: liked ? p.likes.filter((id) => id !== me._id) : [...p.likes, me._id],
    }));
  };

  if (editing) {
    return (
      <article className="card">
        <h3>تعديل البوست</h3>
        <Form
          submit="حفظ"
          extra={<button type="button" onClick={() => setEditing(false)}>إلغاء</button>}
          onSubmit={async ({ content }) => {
            const updated = await request(`/posts/${post._id}`, {
              method: "PATCH",
              body: { content, images: post.images },
            });
            setPost(updated);
            setEditing(false);
          }}
        >
          <textarea name="content" defaultValue={post.content} maxLength={5000} dir="auto" />
        </Form>
      </article>
    );
  }

  return (
    <article className="card">
      <div className="row">
        <Avatar user={post.author} />
        <div className="grow">
          <Link to={`/users/${post.author?._id}`}>{fullName(post.author)}</Link>
          <div className="muted">{formatDate(post.createdAt)}</div>
        </div>
        {mine && <button onClick={() => setEditing(true)}>تعديل</button>}
        {mine && (
          <ActionButton
            className="danger"
            confirmText="تمسح البوست؟"
            onClick={async () => {
              await request(`/posts/${post._id}`, { method: "DELETE" });
              onDeleted?.();
            }}
          >
            مسح
          </ActionButton>
        )}
      </div>
      <div className="content" dir="auto">{post.content}</div>
      <div className="images">
        {post.images?.map((src) => <img key={src} src={src} alt="صورة البوست" loading="lazy" />)}
      </div>
      <div className="row">
        <ActionButton className={liked ? "on" : ""} onClick={toggleLike}>
          {liked ? "❤️" : "🤍"} {post.likes.length}
        </ActionButton>
        <button onClick={() => setShowComments((v) => !v)}>💬 الكومنتات</button>
      </div>
      {showComments && <CommentList url={`/posts/${post._id}/comments`} postOwner={mine} />}
    </article>
  );
}
