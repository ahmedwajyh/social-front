import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { request, uploadImages } from "../api.js";
import { useLoad } from "../hooks.js";
import { useToast } from "../components/Toast.jsx";
import { Form, Status } from "../components/ui.jsx";
import PostCard from "../components/PostCard.jsx";

export function Feed() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const toast = useToast();
  const { data, error, reload } = useLoad(
    () => request(`/posts/feed?page=${page}&limit=10`),
    String(page)
  );

  const publish = async ({ content, images }, form) => {
    if (!content && !images.length) throw new Error("اكتب حاجة أو اختار صورة");
    if (images.length > 5) throw new Error("5 صور بالكتير");
    const urls = images.length ? await uploadImages(images) : [];
    await request("/posts", { body: { content, images: urls } });
    form.reset();
    toast("اتنشر");
    if (page === 1) await reload(); else setParams({});
  };

  return (
    <>
      <div className="card">
        <Form submit="انشر" onSubmit={publish}>
          <textarea name="content" placeholder="بتفكر في إيه؟" maxLength={5000} dir="auto" />
          <label>
            صور (لحد 5، JPG أو PNG أو WEBP، 5MB للصورة)
            <input type="file" name="images" multiple accept="image/jpeg,image/png,image/webp" />
          </label>
        </Form>
      </div>
      {!data ? <Status error={error} reload={reload} /> : (
        <>
          {data.posts.map((post) => <PostCard key={post._id} initialPost={post} onDeleted={reload} />)}
          {!data.posts.length && <p className="muted">مفيش بوستات. تابع ناس من صفحة البحث.</p>}
          <div className="row">
            {page > 1 && <button onClick={() => setParams({ page: page - 1 })}>الأحدث</button>}
            {page < data.pagination.pages && <button onClick={() => setParams({ page: page + 1 })}>الأقدم</button>}
          </div>
        </>
      )}
    </>
  );
}

export function SinglePost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useLoad(() => request(`/posts/${id}`), id);
  if (!data) return <Status error={error} reload={reload} />;
  return <PostCard key={id} initialPost={data} onDeleted={() => navigate("/")} />;
}
