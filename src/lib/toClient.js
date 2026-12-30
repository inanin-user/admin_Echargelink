export function toClient(row) {
  const obj = { ...row };
  if (obj.id !== undefined) {
    obj._id = obj.id;
    delete obj.id;
  }
  for (const key in obj) {
    if (obj[key] instanceof Date) {
      obj[key] = obj[key].toISOString();
    }
  }
  return obj;
}
