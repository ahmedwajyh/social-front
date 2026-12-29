import { request, uploadImages } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useLoad } from "../hooks.js";
import { useToast } from "../components/Toast.jsx";
import { ActionButton, Avatar, Field, Form, Status, UserRow } from "../components/ui.jsx";
import { fullName } from "../utils.js";

export default function Profile() {
  const { me, refreshMe, logout } = useAuth();
  const toast = useToast();
  const requests = useLoad(() => request("/users/me/follow-requests"));

  const save = async ({ fName, lName, bio, age, phone, photo }) => {
    const body = { fName, lName, bio };
    if (age) body.age = Number(age);
    if (phone) body.phone = phone;
    if (photo.length) [body.profilePicture] = await uploadImages(photo);
    await request("/users/me", { method: "PATCH", body });
    await refreshMe();
    toast("اتحفظ");
  };

  const respond = async (id, accept) => {
    await request(`/users/follow-requests/${id}${accept ? "/accept" : ""}`, {
      method: accept ? "POST" : "DELETE",
    });
    await Promise.all([requests.reload(), refreshMe()]);
  };

  const togglePrivacy = async (event) => {
    try {
      await request("/users/me/privacy", { method: "PATCH", body: { isPrivate: event.target.checked } });
      await refreshMe();
      toast("اتحفظ");
    } catch (error) {
      toast(error.message, true);
    }
  };

  return (
    <>
      <div className="card">
        <div className="row">
          <Avatar user={me} />
          <div className="grow">
            <h2>{fullName(me)}</h2>
            <div className="muted">{me.email}</div>
          </div>
        </div>
        <p className="muted">{me.followers?.length || 0} متابِع · بيتابع {me.following?.length || 0}</p>
        <label>
          <input type="checkbox" checked={Boolean(me.isPrivate)} onChange={togglePrivacy} /> حساب خاص
        </label>
      </div>

      <div className="card">
        <h3>تعديل البيانات</h3>
        <Form submit="حفظ" onSubmit={save}>
          <Field label="الاسم الأول" name="fName" defaultValue={me.fName} required minLength={2} maxLength={30} />
          <Field label="الاسم الأخير" name="lName" defaultValue={me.lName} required minLength={2} maxLength={30} />
          <Field label="نبذة" name="bio" defaultValue={me.bio || ""} maxLength={160} />
          <Field label="السن" name="age" type="number" min={20} max={80} defaultValue={me.age ?? ""} />
          <Field label="الموبايل" name="phone" defaultValue={me.phone || ""} pattern="\d{11}" className="ltr" />
          <Field label="صورة البروفايل" name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
        </Form>
      </div>

      <div className="card">
        <h3>طلبات المتابعة ({requests.data?.length ?? 0})</h3>
        {!requests.data ? <Status {...requests} /> : requests.data.map((u) => (
          <UserRow key={u._id} user={u}>
            <ActionButton className="primary" onClick={() => respond(u._id, true)}>قبول</ActionButton>
            <ActionButton onClick={() => respond(u._id, false)}>رفض</ActionButton>
          </UserRow>
        ))}
      </div>

      <div className="card row">
        <ActionButton
          onClick={async () => {
            try { await request("/auth/logout", { method: "POST" }); }
            catch (error) { toast(`خرجت من المتصفح بس: ${error.message}`, true); }
            logout();
          }}
        >
          تسجيل خروج
        </ActionButton>
        <ActionButton
          className="danger"
          confirmText="تمسح حسابك وكل بوستاتك وكومنتاتك؟"
          onClick={async () => {
            await request("/users/me", { method: "DELETE" });
            logout();
          }}
        >
          مسح الحساب
        </ActionButton>
      </div>
    </>
  );
}
