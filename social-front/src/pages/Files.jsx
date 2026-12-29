import { request } from "../api.js";
import { useLoad } from "../hooks.js";
import { useToast } from "../components/Toast.jsx";
import { ActionButton, Field, Form, Status } from "../components/ui.jsx";
import { formatDate } from "../utils.js";

const fileName = (key) => key.split("/").pop().replace(/^[0-9a-f-]{36}_/, "");

export default function Files() {
  const toast = useToast();
  const { data, error, reload } = useLoad(() => request("/auth/get-files"));

  const upload = async ({ file }, form) => {
    const body = new FormData();
    body.append("file", file[0]);
    // الملفات الأكبر من 10MB ليها route تاني وبتتحفظ في فولدر LargeFiles
    const large = file[0].size > 10 * 1024 * 1024;
    await request(large ? "/auth/upload-large-file" : "/auth/upload-file", { body });
    form.reset();
    toast(large ? "اترفع (الملفات الأكبر من 10MB مش بتظهر في القائمة)" : "اترفع");
    await reload();
  };

  return (
    <>
      <div className="card">
        <h3>رفع ملف</h3>
        <Form submit="ارفع" onSubmit={upload}>
          <Field label="لحد 100MB" type="file" name="file" required />
        </Form>
      </div>
      {!data ? <Status error={error} reload={reload} /> : data.files.map((f) => (
        <div className="card row" key={f.key}>
          <div className="grow">
            <div className="ltr" style={{ overflowWrap: "anywhere" }}>{fileName(f.key)}</div>
            <div className="muted">{(f.size / 1024).toFixed(1)} KB · {formatDate(f.lastModified)}</div>
          </div>
          <ActionButton
            onClick={async () => {
              const { url } = await request(`/auth/download-file?key=${encodeURIComponent(f.key)}`);
              window.location.assign(url);
            }}
          >
            تحميل
          </ActionButton>
          <ActionButton
            className="danger"
            confirmText="تمسح الملف؟"
            onClick={async () => {
              await request("/auth/delete-file", { method: "DELETE", body: { key: f.key } });
              await reload();
            }}
          >
            مسح
          </ActionButton>
        </div>
      ))}
      {data && !data.files.length && <p className="muted">مفيش ملفات</p>}
    </>
  );
}
