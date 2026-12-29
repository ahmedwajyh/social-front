export const fullName = (user) =>
  user ? `${user.fName || ""} ${user.lName || ""}`.trim() || "مستخدم" : "مستخدم محذوف";

export const formatDate = (value) =>
  value ? new Date(value).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }) : "";

export const notificationText = {
  like: "عمل لايك على بوستك",
  comment: "علّق على بوستك",
  reply: "رد على كومنتك",
  follow: "بقى بينكم متابعة",
  follow_request: "بعتلك طلب متابعة",
};
