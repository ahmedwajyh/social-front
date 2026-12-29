import { useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useLoad } from "../hooks.js";
import { formatDate, fullName } from "../utils.js";
import { ActionButton, Form, Status } from "./ui.jsx";

function AddBox({ placeholder, onSend }) {
  return (
    <Form
      submit="إرسال"
      onSubmit={async ({ text }, form) => {
        if (!text) return;
        await onSend(text);
        form.reset();
      }}
    >
      <div className="row">
        <input name="text" className="grow" dir="auto" required maxLength={1000} placeholder={placeholder} />
      </div>
    </Form>
  );
}

function CommentItem({ comment, url, isReply, postOwner, parentOwner, onChanged }) {
  const { me } = useAuth();
  const [editing, setEditing] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [text, setText] = useState(comment.text);
  const owner = comment.user?._id === me._id;

  return (
    <div className="comment">
      {editing ? (
        <Form
          submit="حفظ"
          extra={<button type="button" onClick={() => setEditing(false)}>إلغاء</button>}
          onSubmit={async (data) => {
            await request(url, { method: "PATCH", body: { text: data.text } });
            setText(data.text);
            setEditing(false);
          }}
        >
          <textarea name="text" defaultValue={text} required maxLength={1000} dir="auto" />
        </Form>
      ) : (
        <>
          <div>
            <Link to={`/users/${comment.user?._id}`}>{fullName(comment.user)}</Link>{" "}
            <span className="muted">{formatDate(comment.createdAt)}</span>
          </div>
          <div className="content" dir="auto">{text}</div>
          <div className="row">
            {!isReply && <button onClick={() => setShowReplies((v) => !v)}>الردود</button>}
            {owner && <button onClick={() => setEditing(true)}>تعديل</button>}
            {(owner || postOwner || parentOwner) && (
              <ActionButton
                className="danger"
                confirmText="تمسحه؟"
                onClick={async () => {
                  await request(url, { method: "DELETE" });
                  await onChanged();
                }}
              >
                مسح
              </ActionButton>
            )}
          </div>
        </>
      )}
      {showReplies && (
        <CommentList url={`${url}/replies`} isReply postOwner={postOwner} parentOwner={owner} />
      )}
    </div>
  );
}

export default function CommentList({ url, isReply = false, postOwner, parentOwner }) {
  const { data, error, reload } = useLoad(() => request(url), url);
  if (!data) return <Status error={error} reload={reload} />;
  const list = isReply ? data.replies : data.comments;

  return (
    <div>
      <AddBox
        placeholder={isReply ? "اكتب رد..." : "اكتب كومنت..."}
        onSend={async (text) => {
          await request(url, { body: { text } });
          await reload();
        }}
      />
      {list.map((item) => (
        <CommentItem
          key={item._id}
          comment={item}
          url={`${url}/${item._id}`}
          isReply={isReply}
          postOwner={postOwner}
          parentOwner={parentOwner}
          onChanged={reload}
        />
      ))}
    </div>
  );
}
